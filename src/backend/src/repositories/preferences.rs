use rusqlite::{params, Connection, Transaction};

use crate::{
    error::{message, Result},
    models::Preferences,
};

pub(crate) fn load(connection: &Connection) -> Result<Preferences> {
    let mut preferences = Preferences::new();
    let mut statement = connection
        .prepare("SELECT key,value FROM preferences")
        .map_err(message)?;
    let rows = statement
        .query_map([], |row| {
            Ok((row.get::<_, String>(0)?, row.get::<_, String>(1)?))
        })
        .map_err(message)?;
    for row in rows {
        let (key, value) = row.map_err(message)?;
        preferences.insert(key, serde_json::from_str(&value).map_err(message)?);
    }
    Ok(preferences)
}

pub(crate) fn update(transaction: &Transaction<'_>, patch: Preferences) -> Result<()> {
    for (key, value) in patch {
        transaction.execute(
            "INSERT INTO preferences VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value",
            params![key, value.to_string()],
        ).map_err(message)?;
    }
    Ok(())
}

pub(crate) fn clear(transaction: &Transaction<'_>) -> Result<()> {
    transaction
        .execute("DELETE FROM preferences", [])
        .map_err(message)?;
    Ok(())
}
