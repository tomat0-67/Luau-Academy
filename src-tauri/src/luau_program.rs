use mlua::{Lua, MultiValue, VmState};
use serde::Serialize;
use std::collections::HashMap;
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::{Arc, Mutex};
use std::time::{Duration, Instant};

const SIMULATION: &str = include_str!("../../src/runtime/roblox-simulation.luau");

#[derive(Default)]
pub struct ProgramRuns(Mutex<HashMap<String, Arc<AtomicBool>>>);

#[derive(Serialize)]
pub struct ConsoleLine {
    kind: &'static str,
    text: String,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ProgramResult {
    status: &'static str,
    elapsed_ms: u128,
    lines: Vec<ConsoleLine>,
}

#[cfg(test)]
fn execute(source: &str, stopped: Arc<AtomicBool>) -> ProgramResult {
    execute_mode(source, stopped, true)
}

fn execute_mode(source: &str, stopped: Arc<AtomicBool>, simulate: bool) -> ProgramResult {
    let started = Instant::now();
    let lines = Arc::new(Mutex::new(Vec::<ConsoleLine>::new()));
    let result = (|| -> mlua::Result<()> {
        let lua = Lua::new();
        let cancellation = stopped.clone();
        lua.set_interrupt(move |_| {
            if cancellation.load(Ordering::Relaxed) || started.elapsed() >= Duration::from_secs(3) {
                Err(mlua::Error::RuntimeError("Exécution interrompue".into()))
            } else {
                Ok(VmState::Continue)
            }
        });
        let tostring: mlua::Function = lua.globals().get("tostring")?;
        for (name, kind) in [("print", "print"), ("warn", "warn")] {
            let output = lines.clone();
            let stringify = tostring.clone();
            let callback = lua.create_function(move |_, values: MultiValue| {
                let mut parts = Vec::new();
                for value in values {
                    let text: mlua::String = stringify.call(value)?;
                    parts.push(text.to_string_lossy());
                }
                let mut output = output.lock().expect("console lock");
                if output.len() < 500 {
                    output.push(ConsoleLine {
                        kind,
                        text: parts.join("\t"),
                    });
                }
                Ok(())
            })?;
            lua.globals().set(name, callback)?;
        }
        if simulate {
            lua.load(SIMULATION).set_name("simulation").exec()?;
        }
        lua.load(source).set_name("programme").exec()
    })();
    let interrupted =
        stopped.load(Ordering::Relaxed) || started.elapsed() >= Duration::from_secs(3);
    let status = if interrupted {
        "stopped"
    } else if result.is_err() {
        "error"
    } else {
        "finished"
    };
    let mut output = lines.lock().expect("console lock");
    if interrupted {
        output.push(ConsoleLine {
            kind: "message",
            text: "Exécution interrompue ou durée maximale atteinte.".into(),
        });
    } else if let Err(error) = result {
        output.push(ConsoleLine {
            kind: "error",
            text: error.to_string(),
        });
    }
    ProgramResult {
        status,
        elapsed_ms: started.elapsed().as_millis(),
        lines: std::mem::take(&mut *output),
    }
}

#[tauri::command]
pub async fn run_luau_program(
    id: String,
    source: String,
    simulate: Option<bool>,
    runs: tauri::State<'_, ProgramRuns>,
) -> Result<ProgramResult, String> {
    let stopped = Arc::new(AtomicBool::new(false));
    {
        let mut active = runs.0.lock().map_err(|error| error.to_string())?;
        if active.contains_key(&id) {
            return Err("Exécution déjà active.".into());
        }
        active.insert(id.clone(), stopped.clone());
    }
    let result = tauri::async_runtime::spawn_blocking(move || {
        execute_mode(&source, stopped, simulate.unwrap_or(true))
    })
    .await;
    runs.0
        .lock()
        .map_err(|error| error.to_string())?
        .remove(&id);
    result.map_err(|error| error.to_string())
}

#[tauri::command]
pub fn stop_luau_program(id: String, runs: tauri::State<'_, ProgramRuns>) -> Result<(), String> {
    if let Some(stopped) = runs.0.lock().map_err(|error| error.to_string())?.get(&id) {
        stopped.store(true, Ordering::Relaxed);
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn standard_mode_has_no_roblox_globals() {
        let result = execute_mode(
            "print(typeof(Instance), typeof(Vector3), typeof(workspace))",
            Arc::new(AtomicBool::new(false)),
            false,
        );
        assert_eq!(result.status, "finished");
        assert_eq!(result.lines[0].text, "nil\tnil\tnil");
    }

    #[test]
    fn simulator_reports_parts() {
        let result = execute(
            r#"local p = Instance.new("Part")
            p.Name = "Cube"
            p.Size = Vector3.new(4, 1, 4)
            p.Position = Vector3.new(0, 5, 0)
            p.Anchored = true
            p.Parent = workspace
            print(p.Name)
            __academy_emit_scene()"#,
            Arc::new(AtomicBool::new(false)),
        );
        assert_eq!(result.status, "finished");
        assert_eq!(result.lines[0].text, "Cube");
        assert!(result.lines[1].text.contains("\"size\":[4,1,4]"));
    }

    #[test]
    fn runs_and_captures_output() {
        let result = execute(
            "local x: number = 2; x += 3; print(x); warn('attention')",
            Arc::new(AtomicBool::new(false)),
        );
        assert_eq!(result.status, "finished");
        assert_eq!(result.lines[0].text, "5");
        assert_eq!(result.lines[1].kind, "warn");
    }

    #[test]
    fn reports_errors_and_simulates_events() {
        let result = execute(
            r#"
            local part = Instance.new("Part", workspace)
            part.Name = "Cube"
            part.Touched:Connect(function(other) print(other.Name) end)
            part:SimulateTouch({Name = "Joueur"})
            game:GetService("Players").PlayerAdded:Connect(function(p) print(p.Name) end)
            game:GetService("Players"):AddPlayer("Alex")
            print(workspace:FindFirstChild("Cube"):IsA("BasePart"))
        "#,
            Arc::new(AtomicBool::new(false)),
        );
        assert_eq!(
            result.status,
            "finished",
            "{:?}",
            result.lines.iter().map(|l| &l.text).collect::<Vec<_>>()
        );
        assert_eq!(
            result
                .lines
                .iter()
                .map(|line| line.text.as_str())
                .collect::<Vec<_>>(),
            ["Joueur", "Alex", "true"]
        );
        assert_eq!(
            execute("local =", Arc::new(AtomicBool::new(false))).status,
            "error"
        );
    }

    #[test]
    fn stops_a_running_program() {
        let stopped = Arc::new(AtomicBool::new(false));
        let flag = stopped.clone();
        let thread = std::thread::spawn(move || {
            std::thread::sleep(Duration::from_millis(30));
            flag.store(true, Ordering::Relaxed);
        });
        let result = execute("while true do end", stopped);
        thread.join().unwrap();
        assert_eq!(result.status, "stopped");
    }
}
