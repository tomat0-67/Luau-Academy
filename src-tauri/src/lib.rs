mod luau_exercises;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_sql::Builder::default().build())
        .invoke_handler(tauri::generate_handler![luau_exercises::run_luau_exercise])
        .run(tauri::generate_context!())
        .expect("error while running Luau Academy");
}
