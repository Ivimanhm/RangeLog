use rusqlite::Transaction;

use super::AppService;
use crate::{
    error::Result,
    models::Session,
    repositories,
    storage::{PhotoBatch, PhotoStore},
    validation::validate_session,
};

impl AppService {
    pub fn save_session(&mut self, session: &Session) -> Result<()> {
        validate_session(session)?;
        self.transaction(|transaction, photos, created| {
            write_session(transaction, photos, session, created)
        })
    }

    pub fn delete_session(&mut self, id: &str) -> Result<()> {
        repositories::sessions::delete(&self.connection, id)?;
        self.cleanup_photos();
        Ok(())
    }
}

pub(super) fn write_session(
    transaction: &Transaction<'_>,
    photos: &PhotoStore,
    session: &Session,
    created: &mut PhotoBatch,
) -> Result<()> {
    repositories::sessions::replace(transaction, session)?;
    for (position, target) in session.targets.iter().enumerate() {
        repositories::targets::insert(transaction, &session.id, position, target)?;
        if let Some(photo) = &target.photo {
            let reference = photos.write(photo, created)?;
            repositories::photos::insert(transaction, &target.id, &reference)?;
        }
    }
    Ok(())
}
