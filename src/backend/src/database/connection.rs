use std::{fs, path::Path};

use rusqlite::Connection;

use crate::error::{message, Result};

pub(crate) fn open(directory: &Path) -> Result<Connection> {
    fs::create_dir_all(directory).map_err(message)?;
    let connection = Connection::open(directory.join("rangelog.sqlite")).map_err(message)?;
    connection
        .execute_batch("PRAGMA foreign_keys=ON; PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000;")
        .map_err(message)?;
    super::migrations::apply(&connection)?;
    Ok(connection)
}
