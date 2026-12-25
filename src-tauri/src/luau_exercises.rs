use mlua::{Function, Lua, MultiValue, Value, VmState};
use serde::{Deserialize, Serialize};
use serde_json::Value as Json;
use std::time::{Duration, Instant};

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ExerciseInput {
    source: String,
    entry_point: String,
    tests: Vec<TestCase>,
}

#[derive(Deserialize)]
pub struct TestCase {
    id: String,
    label: String,
    args: Vec<Json>,
    expected: Json,
}

#[derive(Serialize)]
pub struct TestResult {
    id: String,
    passed: bool,
    message: String,
}

#[derive(Serialize)]
pub struct RunResult {
    tests: Vec<TestResult>,
    #[serde(skip_serializing_if = "Option::is_none")]
    error: Option<String>,
}

fn to_luau(lua: &Lua, value: &Json) -> mlua::Result<Value> {
    Ok(match value {
        Json::Null => Value::Nil,
        Json::Bool(v) => Value::Boolean(*v),
        Json::Number(v) => Value::Number(v.as_f64().unwrap_or(f64::NAN)),
        Json::String(v) => Value::String(lua.create_string(v)?),
        Json::Array(values) => {
            let table = lua.create_table()?;
            for (index, item) in values.iter().enumerate() {
                table.raw_set(index + 1, to_luau(lua, item)?)?;
            }
            Value::Table(table)
        }
        Json::Object(values) => {
            let table = lua.create_table()?;
            for (key, item) in values {
                table.raw_set(key.as_str(), to_luau(lua, item)?)?;
            }
            Value::Table(table)
        }
    })
}

fn matches_expected(actual: &Value, expected: &Json) -> mlua::Result<bool> {
    Ok(match (actual, expected) {
        (Value::Nil, Json::Null) => true,
        (Value::Boolean(a), Json::Bool(b)) => a == b,
        (Value::Integer(a), Json::Number(b)) => Some(*a as f64) == b.as_f64(),
        (Value::Number(a), Json::Number(b)) => Some(*a) == b.as_f64(),
        (Value::String(a), Json::String(b)) => a.as_bytes().as_ref() == b.as_bytes(),
        (Value::Table(table), Json::Array(items)) => {
            let count = table
                .pairs::<Value, Value>()
                .try_fold(0usize, |n, pair| pair.map(|_| n + 1))?;
            if count != items.len() {
                return Ok(false);
            }
            for (index, item) in items.iter().enumerate() {
                if !matches_expected(&table.raw_get::<Value>(index + 1)?, item)? {
                    return Ok(false);
                }
            }
            true
        }
        (Value::Table(table), Json::Object(items)) => {
            let count = table
                .pairs::<Value, Value>()
                .try_fold(0usize, |n, pair| pair.map(|_| n + 1))?;
            if count != items.len() {
                return Ok(false);
            }
            for (key, item) in items {
                if !matches_expected(&table.raw_get::<Value>(key.as_str())?, item)? {
                    return Ok(false);
                }
            }
            true
        }
        _ => false,
    })
}

fn run_case(source: &str, test: &TestCase) -> mlua::Result<bool> {
    let lua = Lua::new();
    let deadline = Instant::now() + Duration::from_millis(500);
    lua.set_interrupt(move |_| {
        if Instant::now() >= deadline {
            Err(mlua::Error::RuntimeError(
                "Temps d’exécution dépassé".into(),
            ))
        } else {
            Ok(VmState::Continue)
        }
    });
    let function: Function = lua.load(source).set_name("exercice").eval()?;
    let args = test
        .args
        .iter()
        .map(|arg| to_luau(&lua, arg))
        .collect::<mlua::Result<Vec<_>>>()?;
    let actual: Value = function.call(MultiValue::from_vec(args))?;
    matches_expected(&actual, &test.expected)
}

pub fn run_tests(input: ExerciseInput) -> RunResult {
    if input.tests.is_empty() || input.entry_point.is_empty() {
        return RunResult {
            tests: vec![],
            error: Some("Configuration de l’exercice incomplète.".into()),
        };
    }
    let tests = input
        .tests
        .iter()
        .map(|test| {
            let (passed, message) = match run_case(&input.source, test) {
                Ok(true) => (true, format!("{} · réussi", test.label)),
                Ok(false) => (false, format!("{} · résultat inattendu", test.label)),
                Err(error) => (false, format!("{} · {}", test.label, error)),
            };
            TestResult {
                id: test.id.clone(),
                passed,
                message,
            }
        })
        .collect();
    RunResult { tests, error: None }
}

#[tauri::command]
pub async fn run_luau_exercise(input: ExerciseInput) -> Result<RunResult, String> {
    tauri::async_runtime::spawn_blocking(move || run_tests(input))
        .await
        .map_err(|error| error.to_string())
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    fn input(source: &str, expected: Json, args: Vec<Json>) -> ExerciseInput {
        ExerciseInput {
            source: source.into(),
            entry_point: "f".into(),
            tests: vec![TestCase {
                id: "case".into(),
                label: "Cas".into(),
                args,
                expected,
            }],
        }
    }

    #[test]
    fn runs_real_luau_and_checks_results() {
        let result = run_tests(input(
            "local function f(a, b) local n = a; n += b; return n end return f",
            json!(5),
            vec![json!(2), json!(3)],
        ));
        assert!(result.tests[0].passed, "{}", result.tests[0].message);
        assert!(
            !run_tests(input(
                "return function(a) return a - 1 end",
                json!(5),
                vec![json!(2)]
            ))
            .tests[0]
                .passed
        );
    }

    #[test]
    fn handles_tables_and_errors() {
        assert!(
            run_tests(input(
                "return function(x) return {value = x[1]} end",
                json!({"value": 4}),
                vec![json!([4])]
            ))
            .tests[0]
                .passed
        );
        assert!(
            run_tests(input(
                "return function() return nil end",
                Json::Null,
                vec![]
            ))
            .tests[0]
                .passed
        );
        assert!(!run_tests(input("local function", json!(1), vec![])).tests[0].passed);
        assert!(
            !run_tests(input(
                "return function() error('échec') end",
                json!(1),
                vec![]
            ))
            .tests[0]
                .passed
        );
    }

    #[test]
    fn actual_bank_corrections() {
        let cases: Vec<ExerciseInput> = serde_json::from_str(include_str!(
            "../../src/exercises/fixtures/programming-corrections.json"
        ))
        .unwrap();
        assert_eq!(cases.len(), 4);
        for case in cases {
            let result = run_tests(case);
            assert!(
                result.tests.iter().all(|test| test.passed),
                "{:?}",
                result
                    .tests
                    .iter()
                    .map(|test| &test.message)
                    .collect::<Vec<_>>()
            );
        }
    }

    #[test]
    fn project_solutions_pass_real_luau_tests() {
        #[derive(serde::Deserialize)]
        #[serde(rename_all = "camelCase")]
        struct Project {
            solution: String,
            entry_point: String,
            tests: Vec<TestCase>,
        }
        let projects: Vec<Project> =
            serde_json::from_str(include_str!("../../content/projects/logic-projects.json"))
                .unwrap();
        assert_eq!(projects.len(), 3);
        for project in projects {
            let result = run_tests(ExerciseInput {
                source: project.solution,
                entry_point: project.entry_point,
                tests: project.tests,
            });
            assert!(result.tests.iter().all(|test| test.passed));
        }
    }

    #[test]
    fn guided_project_solutions_pass_real_luau_tests() {
        #[derive(serde::Deserialize)]
        #[serde(rename_all = "camelCase")]
        struct Project {
            id: String,
            solution: String,
            entry_point: String,
            tests: Vec<TestCase>,
        }
        let projects: Vec<Project> =
            serde_json::from_str(include_str!("../../content/projects/guided-projects.json"))
                .unwrap();
        assert_eq!(projects.len(), 16);
        for project in projects {
            let result = run_tests(ExerciseInput {
                source: project.solution,
                entry_point: project.entry_point,
                tests: project.tests,
            });
            assert!(
                result.tests.iter().all(|test| test.passed),
                "{}: {:?}",
                project.id,
                result
                    .tests
                    .iter()
                    .map(|test| &test.message)
                    .collect::<Vec<_>>()
            );
        }
    }

    #[test]
    fn stops_long_running_code() {
        assert!(
            !run_tests(input(
                "return function() while true do end end",
                json!(1),
                vec![]
            ))
            .tests[0]
                .passed
        );
    }
}
