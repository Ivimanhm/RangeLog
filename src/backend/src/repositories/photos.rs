use std::collections::HashSet;

use rusqlite::{params, Connection, Transaction};

use crate::{
    error::{message, Result},
    models::PhotoReference,
};

pub(crate) fn insert(
    transaction: &Transaction<'_>,
    target_id: &str,
    photo: &PhotoReference,
) -> Result<()> {
    transaction
        .execute(
            "INSERT INTO photos VALUES (?,?,?,?)",
            params![target_id, photo.path, photo.name, photo.mime],
        )
        .map_err(message)?;
    Ok(())
}

pub(crate) fn referenced_paths(connection: &Connection) -> Result<HashSet<String>> {
    let mut statement = connection
        .prepare("SELECT path FROM photos")
        .map_err(message)?;
    let rows = statement
        .query_map([], |row| row.get::<_, String>(0))
        .map_err(message)?;
    Ok(rows.filter_map(std::result::Result::ok).collect())
}
