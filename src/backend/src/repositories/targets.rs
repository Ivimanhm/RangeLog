use rusqlite::{params, Connection, Transaction};

use super::records::TargetRecord;
use crate::{
    error::{message, Result},
    models::{PhotoReference, Target},
};

pub(crate) fn list(connection: &Connection, session_id: &str) -> Result<Vec<TargetRecord>> {
    let mut statement = connection
        .prepare(
            "SELECT t.id,t.score,t.shots,p.path,p.name,p.mime
         FROM targets t LEFT JOIN photos p ON p.target_id=t.id
         WHERE t.session_id=? ORDER BY t.position",
        )
        .map_err(message)?;
    let rows = statement
        .query_map([session_id], |row| {
            let photo = row
                .get::<_, Option<String>>(3)?
                .map(|path| -> rusqlite::Result<PhotoReference> {
                    Ok(PhotoReference {
                        path,
                        name: row.get::<_, Option<String>>(4)?.unwrap_or_default(),
                        mime: row
                            .get::<_, Option<String>>(5)?
                            .unwrap_or_else(|| "image/jpeg".into()),
                    })
                })
                .transpose()?;
            Ok((
                row.get::<_, String>(0)?,
                row.get::<_, i64>(1)?,
                row.get::<_, String>(2)?,
                photo,
            ))
        })
        .map_err(message)?;
    rows.map(|row| {
        let (id, score, shots, photo) = row.map_err(message)?;
        Ok(TargetRecord {
            id,
            score,
            shots: serde_json::from_str(&shots).map_err(message)?,
            photo,
        })
    })
    .collect()
}

pub(crate) fn insert(
    transaction: &Transaction<'_>,
    session_id: &str,
    position: usize,
    target: &Target,
) -> Result<()> {
    transaction
        .execute(
            "INSERT INTO targets VALUES (?,?,?,?,?)",
            params![
                target.id,
                session_id,
                position as i64,
                target.score,
                serde_json::to_string(&target.shots).map_err(message)?,
            ],
        )
        .map_err(message)?;
    Ok(())
}
