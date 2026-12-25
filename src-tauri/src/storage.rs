use serde::{Deserialize, Serialize};
use sqlx::{
    sqlite::{SqliteConnectOptions, SqlitePoolOptions},
    Row, SqlitePool,
};
use tauri::{Manager, State};
use tokio::sync::OnceCell;

#[derive(Default)]
pub struct StorageDb(OnceCell<SqlitePool>);

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct StorageRecord {
    key: String,
    value: String,
    revision: i64,
    updated_at: String,
    device_id: String,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Snapshot {
    id: String,
    created_at: String,
    label: String,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct StorageState {
    initialized: bool,
    device_id: Option<String>,
    records: Vec<StorageRecord>,
}

fn error(e: impl std::fmt::Display) -> String {
    e.to_string()
}

async fn migrate(pool: &SqlitePool) -> Result<(), String> {
    let version: i64 = sqlx::query_scalar("PRAGMA user_version")
        .fetch_one(pool)
        .await
        .map_err(error)?;
    if version > 2 {
        return Err("Base créée par une version plus récente de Luau Academy.".into());
    }
    let mut tx = pool.begin().await.map_err(error)?;
    if version < 1 {
        sqlx::query("CREATE TABLE records (key TEXT PRIMARY KEY, value TEXT NOT NULL)")
            .execute(&mut *tx)
            .await
            .map_err(error)?;
        sqlx::query("CREATE TABLE metadata (key TEXT PRIMARY KEY, value TEXT NOT NULL)")
            .execute(&mut *tx)
            .await
            .map_err(error)?;
    }
    if version < 2 {
        sqlx::query("ALTER TABLE records ADD COLUMN revision INTEGER NOT NULL DEFAULT 1")
            .execute(&mut *tx)
            .await
            .map_err(error)?;
        sqlx::query("ALTER TABLE records ADD COLUMN updated_at TEXT NOT NULL DEFAULT ''")
            .execute(&mut *tx)
            .await
            .map_err(error)?;
        sqlx::query("ALTER TABLE records ADD COLUMN device_id TEXT NOT NULL DEFAULT ''")
            .execute(&mut *tx)
            .await
            .map_err(error)?;
        sqlx::query("CREATE TABLE snapshots (id TEXT PRIMARY KEY, created_at TEXT NOT NULL, label TEXT NOT NULL, payload TEXT NOT NULL)").execute(&mut *tx).await.map_err(error)?;
        sqlx::query("PRAGMA user_version = 2")
            .execute(&mut *tx)
            .await
            .map_err(error)?;
    }
    tx.commit().await.map_err(error)
}

impl StorageDb {
    async fn pool(&self, app: &tauri::AppHandle) -> Result<&SqlitePool, String> {
        self.0
            .get_or_try_init(|| async {
                let directory = app.path().app_data_dir().map_err(error)?;
                std::fs::create_dir_all(&directory).map_err(error)?;
                let options = SqliteConnectOptions::new()
                    .filename(directory.join("academy.sqlite3"))
                    .create_if_missing(true);
                let pool = SqlitePoolOptions::new()
                    .max_connections(1)
                    .connect_with(options)
                    .await
                    .map_err(error)?;
                migrate(&pool).await?;
                Ok(pool)
            })
            .await
    }
}

fn check_record(record: &StorageRecord) -> Result<(), String> {
    if !record.key.starts_with("luau-academy.")
        || record.key.len() > 200
        || record.revision < 1
        || record.value.len() > 10_000_000
    {
        return Err("Enregistrement local invalide.".into());
    }
    Ok(())
}

async fn records(pool: &SqlitePool) -> Result<Vec<StorageRecord>, String> {
    let rows =
        sqlx::query("SELECT key, value, revision, updated_at, device_id FROM records ORDER BY key")
            .fetch_all(pool)
            .await
            .map_err(error)?;
    rows.into_iter()
        .map(|row| {
            Ok(StorageRecord {
                key: row.try_get("key").map_err(error)?,
                value: row.try_get("value").map_err(error)?,
                revision: row.try_get("revision").map_err(error)?,
                updated_at: row.try_get("updated_at").map_err(error)?,
                device_id: row.try_get("device_id").map_err(error)?,
            })
        })
        .collect()
}

async fn state(pool: &SqlitePool) -> Result<StorageState, String> {
    let device_id: Option<String> =
        sqlx::query_scalar("SELECT value FROM metadata WHERE key = 'device_id'")
            .fetch_optional(pool)
            .await
            .map_err(error)?;
    Ok(StorageState {
        initialized: device_id.is_some(),
        device_id,
        records: records(pool).await?,
    })
}

async fn insert(
    tx: &mut sqlx::Transaction<'_, sqlx::Sqlite>,
    record: &StorageRecord,
) -> Result<(), String> {
    check_record(record)?;
    sqlx::query(
        "INSERT INTO records (key, value, revision, updated_at, device_id) VALUES (?, ?, ?, ?, ?)",
    )
    .bind(&record.key)
    .bind(&record.value)
    .bind(record.revision)
    .bind(&record.updated_at)
    .bind(&record.device_id)
    .execute(&mut **tx)
    .await
    .map_err(error)?;
    Ok(())
}

async fn snapshot_in(
    tx: &mut sqlx::Transaction<'_, sqlx::Sqlite>,
    snapshot: &Snapshot,
) -> Result<(), String> {
    let rows =
        sqlx::query("SELECT key, value, revision, updated_at, device_id FROM records ORDER BY key")
            .fetch_all(&mut **tx)
            .await
            .map_err(error)?;
    let mut current = Vec::new();
    for row in rows {
        current.push(StorageRecord {
            key: row.try_get("key").map_err(error)?,
            value: row.try_get("value").map_err(error)?,
            revision: row.try_get("revision").map_err(error)?,
            updated_at: row.try_get("updated_at").map_err(error)?,
            device_id: row.try_get("device_id").map_err(error)?,
        });
    }
    let payload = serde_json::to_string(&current).map_err(error)?;
    sqlx::query("INSERT INTO snapshots (id, created_at, label, payload) VALUES (?, ?, ?, ?)")
        .bind(&snapshot.id)
        .bind(&snapshot.created_at)
        .bind(&snapshot.label)
        .bind(payload)
        .execute(&mut **tx)
        .await
        .map_err(error)?;
    sqlx::query("DELETE FROM snapshots WHERE id NOT IN (SELECT id FROM snapshots ORDER BY created_at DESC, id DESC LIMIT 5)")
        .execute(&mut **tx).await.map_err(error)?;
    Ok(())
}

async fn replace_in(
    pool: &SqlitePool,
    replacement: &[StorageRecord],
    snapshot: &Snapshot,
) -> Result<(), String> {
    for record in replacement {
        check_record(record)?;
    }
    let mut tx = pool.begin().await.map_err(error)?;
    snapshot_in(&mut tx, snapshot).await?;
    sqlx::query("DELETE FROM records")
        .execute(&mut *tx)
        .await
        .map_err(error)?;
    for record in replacement {
        insert(&mut tx, record).await?;
    }
    tx.commit().await.map_err(error)
}

#[tauri::command]
pub async fn storage_load(
    app: tauri::AppHandle,
    db: State<'_, StorageDb>,
) -> Result<StorageState, String> {
    state(db.pool(&app).await?).await
}

#[tauri::command]
pub async fn storage_initialize(
    app: tauri::AppHandle,
    db: State<'_, StorageDb>,
    device_id: String,
    records: Vec<StorageRecord>,
) -> Result<StorageState, String> {
    let pool = db.pool(&app).await?;
    let mut tx = pool.begin().await.map_err(error)?;
    let exists: Option<String> =
        sqlx::query_scalar("SELECT value FROM metadata WHERE key = 'device_id'")
            .fetch_optional(&mut *tx)
            .await
            .map_err(error)?;
    if exists.is_none() {
        for record in &records {
            insert(&mut tx, record).await?;
        }
        sqlx::query("INSERT INTO metadata (key, value) VALUES ('device_id', ?)")
            .bind(device_id)
            .execute(&mut *tx)
            .await
            .map_err(error)?;
    }
    tx.commit().await.map_err(error)?;
    state(pool).await
}

async fn write_in(pool: &SqlitePool, records: &[StorageRecord]) -> Result<(), String> {
    let mut tx = pool.begin().await.map_err(error)?;
    for record in records {
        check_record(record)?;
        if record.revision == 1 {
            let result = sqlx::query("INSERT OR IGNORE INTO records (key, value, revision, updated_at, device_id) VALUES (?, ?, ?, ?, ?)")
                .bind(&record.key).bind(&record.value).bind(record.revision)
                .bind(&record.updated_at).bind(&record.device_id)
                .execute(&mut *tx).await.map_err(error)?;
            if result.rows_affected() != 1 {
                return Err(format!("Conflit de révision pour {}.", record.key));
            }
        } else {
            let result = sqlx::query("UPDATE records SET value=?, revision=?, updated_at=?, device_id=? WHERE key=? AND revision=?")
                .bind(&record.value).bind(record.revision).bind(&record.updated_at).bind(&record.device_id)
                .bind(&record.key).bind(record.revision - 1).execute(&mut *tx).await.map_err(error)?;
            if result.rows_affected() != 1 {
                return Err(format!("Conflit de révision pour {}.", record.key));
            }
        }
    }
    tx.commit().await.map_err(error)
}

#[tauri::command]
pub async fn storage_write(
    app: tauri::AppHandle,
    db: State<'_, StorageDb>,
    records: Vec<StorageRecord>,
) -> Result<(), String> {
    write_in(db.pool(&app).await?, &records).await
}

#[tauri::command]
pub async fn storage_snapshot(
    app: tauri::AppHandle,
    db: State<'_, StorageDb>,
    snapshot: Snapshot,
) -> Result<(), String> {
    let mut tx = db.pool(&app).await?.begin().await.map_err(error)?;
    snapshot_in(&mut tx, &snapshot).await?;
    tx.commit().await.map_err(error)
}

#[tauri::command]
pub async fn storage_snapshots(
    app: tauri::AppHandle,
    db: State<'_, StorageDb>,
) -> Result<Vec<Snapshot>, String> {
    let rows = sqlx::query(
        "SELECT id, created_at, label FROM snapshots ORDER BY created_at DESC, id DESC",
    )
    .fetch_all(db.pool(&app).await?)
    .await
    .map_err(error)?;
    rows.into_iter()
        .map(|row| {
            Ok(Snapshot {
                id: row.try_get("id").map_err(error)?,
                created_at: row.try_get("created_at").map_err(error)?,
                label: row.try_get("label").map_err(error)?,
            })
        })
        .collect()
}

#[tauri::command]
pub async fn storage_replace(
    app: tauri::AppHandle,
    db: State<'_, StorageDb>,
    records: Vec<StorageRecord>,
    snapshot: Snapshot,
) -> Result<(), String> {
    replace_in(db.pool(&app).await?, &records, &snapshot).await
}

#[tauri::command]
pub async fn storage_restore(
    app: tauri::AppHandle,
    db: State<'_, StorageDb>,
    id: String,
    snapshot: Snapshot,
) -> Result<(), String> {
    let pool = db.pool(&app).await?;
    let payload: String = sqlx::query_scalar("SELECT payload FROM snapshots WHERE id = ?")
        .bind(id)
        .fetch_one(pool)
        .await
        .map_err(error)?;
    let replacement: Vec<StorageRecord> = serde_json::from_str(&payload).map_err(error)?;
    replace_in(pool, &replacement, &snapshot).await
}

#[cfg(test)]
mod tests {
    use super::*;
    fn record(value: &str, revision: i64) -> StorageRecord {
        StorageRecord {
            key: "luau-academy.profile-name".into(),
            value: value.into(),
            revision,
            updated_at: "2026-01-01T00:00:00Z".into(),
            device_id: "device".into(),
        }
    }
    fn snap(id: &str) -> Snapshot {
        Snapshot {
            id: id.into(),
            created_at: id.into(),
            label: "Test".into(),
        }
    }

    #[test]
    fn migrations_and_restore_are_transactional() {
        tauri::async_runtime::block_on(async {
            let pool = SqlitePoolOptions::new()
                .max_connections(1)
                .connect("sqlite::memory:")
                .await
                .unwrap();
            migrate(&pool).await.unwrap();
            migrate(&pool).await.unwrap();
            let mut tx = pool.begin().await.unwrap();
            insert(&mut tx, &record("Alex", 1)).await.unwrap();
            tx.commit().await.unwrap();
            replace_in(&pool, &[record("Sam", 2)], &snap("2026-01-01"))
                .await
                .unwrap();
            assert_eq!(records(&pool).await.unwrap()[0].value, "Sam");
            let payload: String = sqlx::query_scalar("SELECT payload FROM snapshots")
                .fetch_one(&pool)
                .await
                .unwrap();
            let original: Vec<StorageRecord> = serde_json::from_str(&payload).unwrap();
            replace_in(&pool, &original, &snap("2026-01-02"))
                .await
                .unwrap();
            assert_eq!(records(&pool).await.unwrap()[0].value, "Alex");
            assert!(
                replace_in(&pool, &[record("invalid", 0)], &snap("2026-01-03"))
                    .await
                    .is_err()
            );
            assert_eq!(records(&pool).await.unwrap()[0].value, "Alex");
        });
    }

    #[test]
    fn writes_check_revisions() {
        tauri::async_runtime::block_on(async {
            let pool = SqlitePoolOptions::new()
                .max_connections(1)
                .connect("sqlite::memory:")
                .await
                .unwrap();
            migrate(&pool).await.unwrap();
            assert!(write_in(&pool, &[record("missing", 2)]).await.is_err());
            write_in(&pool, &[record("Alex", 1)]).await.unwrap();
            assert!(write_in(&pool, &[record("stale", 1)]).await.is_err());
            write_in(&pool, &[record("Sam", 2)]).await.unwrap();
            assert!(write_in(&pool, &[record("stale", 2)]).await.is_err());
            assert_eq!(records(&pool).await.unwrap()[0].value, "Sam");
        });
    }

    #[test]
    fn upgrades_version_one() {
        tauri::async_runtime::block_on(async {
            let pool = SqlitePoolOptions::new()
                .max_connections(1)
                .connect("sqlite::memory:")
                .await
                .unwrap();
            sqlx::query("CREATE TABLE records (key TEXT PRIMARY KEY, value TEXT NOT NULL)")
                .execute(&pool)
                .await
                .unwrap();
            sqlx::query("CREATE TABLE metadata (key TEXT PRIMARY KEY, value TEXT NOT NULL)")
                .execute(&pool)
                .await
                .unwrap();
            sqlx::query("INSERT INTO records VALUES ('luau-academy.profile-name', 'Alex')")
                .execute(&pool)
                .await
                .unwrap();
            sqlx::query("PRAGMA user_version = 1")
                .execute(&pool)
                .await
                .unwrap();
            migrate(&pool).await.unwrap();
            assert_eq!(records(&pool).await.unwrap()[0].value, "Alex");
            assert_eq!(records(&pool).await.unwrap()[0].revision, 1);
        });
    }
}
