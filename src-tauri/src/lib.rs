mod luau_exercises;
mod luau_program;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_sql::Builder::default().build())
        .manage(luau_program::ProgramRuns::default())
        .invoke_handler(tauri::generate_handler![
            luau_exercises::run_luau_exercise,
            luau_program::run_luau_program,
            luau_program::stop_luau_program
        ])
        .run(tauri::generate_context!())
        .expect("error while running Luau Academy");
}
