use rusqlite::Connection;

use crate::error::{message, Result};

const CURRENT_VERSION: u32 = 1;

pub(super) fn apply(connection: &Connection) -> Result<()> {
    let version: u32 = connection
        .query_row("PRAGMA user_version", [], |row| row.get(0))
        .map_err(message)?;
    if version > CURRENT_VERSION {
        return Err("La base de datos pertenece a una versión más reciente de RangeLog.".into());
    }
    if version == 0 {
        connection
            .execute_batch(include_str!("../../migrations/001_initial.sql"))
            .map_err(message)?;
    }
    Ok(())
}
