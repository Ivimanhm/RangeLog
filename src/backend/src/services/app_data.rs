use crate::{
    error::Result,
    models::{AppData, Session, Target},
    repositories,
};

use super::AppService;

impl AppService {
    pub fn load_state(&self) -> Result<AppData> {
        let mut sessions = Vec::new();
        for record in repositories::sessions::list(&self.connection)? {
            let mut targets = Vec::new();
            for target in repositories::targets::list(&self.connection, &record.id)? {
                targets.push(Target {
                    id: target.id,
                    score: target.score,
                    shots: target.shots,
                    photo: target
                        .photo
                        .map(|photo| self.photos.read(photo))
                        .transpose()?,
                });
            }
            sessions.push(Session {
                id: record.id,
                date: record.date,
                distance: record.distance,
                notes: record.notes,
                targets,
            });
        }
        Ok(AppData {
            sessions,
            preferences: repositories::preferences::load(&self.connection)?,
        })
    }
}
