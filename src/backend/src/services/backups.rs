use std::collections::HashSet;

use crate::{
    error::Result,
    models::AppData,
    repositories,
    validation::{backup_preferences, validate_session},
};

use super::{sessions::write_session, AppService};

impl AppService {
    pub fn restore_backup(&mut self, data: AppData) -> Result<()> {
        let preferences = backup_preferences(&data.preferences)?;
        let mut ids = HashSet::new();
        for session in &data.sessions {
            validate_session(session)?;
            if !ids.insert(&session.id) {
                return Err("Sesiones duplicadas en la copia.".into());
            }
        }
        self.transaction(|transaction, photos, created| {
            repositories::sessions::clear(transaction)?;
            repositories::preferences::clear(transaction)?;
            repositories::preferences::update(transaction, preferences)?;
            for session in &data.sessions {
                write_session(transaction, photos, session, created)?;
            }
            // Una restauración no recupera borradores ni cálculos transitorios.
            Ok(())
        })
    }
}
