mod luau_exercises;
mod luau_program;
mod storage;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .manage(luau_program::ProgramRuns::default())
        .manage(storage::StorageDb::default())
        .invoke_handler(tauri::generate_handler![
            luau_exercises::run_luau_exercise,
            luau_program::run_luau_program,
            luau_program::stop_luau_program,
            storage::storage_load,
            storage::storage_initialize,
            storage::storage_write,
            storage::storage_snapshot,
            storage::storage_snapshots,
            storage::storage_replace,
            storage::storage_restore
        ])
        .run(tauri::generate_context!())
        .expect("error while running Luau Academy");
}
