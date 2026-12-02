use rusqlite::{params, Connection, Transaction};

use super::records::SessionRecord;
use crate::{
    error::{message, Result},
    models::Session,
};

pub(crate) fn list(connection: &Connection) -> Result<Vec<SessionRecord>> {
    let mut statement = connection
        .prepare("SELECT id,date,distance,notes FROM sessions ORDER BY date DESC,id DESC")
        .map_err(message)?;
    let rows = statement
        .query_map([], |row| {
            Ok(SessionRecord {
                id: row.get(0)?,
                date: row.get(1)?,
                distance: row.get(2)?,
                notes: row.get(3)?,
            })
        })
        .map_err(message)?;
    rows.map(|row| row.map_err(message)).collect()
}

pub(crate) fn replace(transaction: &Transaction<'_>, session: &Session) -> Result<()> {
    delete(transaction, &session.id)?;
    transaction
        .execute(
            "INSERT INTO sessions VALUES (?,?,?,?)",
            params![session.id, session.date, session.distance, session.notes],
        )
        .map_err(message)?;
    Ok(())
}

pub(crate) fn delete(connection: &Connection, id: &str) -> Result<()> {
    connection
        .execute("DELETE FROM sessions WHERE id=?", [id])
        .map_err(message)?;
    Ok(())
}

pub(crate) fn clear(transaction: &Transaction<'_>) -> Result<()> {
    transaction
        .execute("DELETE FROM sessions", [])
        .map_err(message)?;
    Ok(())
}
