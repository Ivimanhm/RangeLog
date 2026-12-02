use crate::{
    error::{message, Result},
    models::Preferences,
    repositories,
    validation::validate_preferences,
};

use super::AppService;

impl AppService {
    pub fn set_preferences(&mut self, patch: Preferences) -> Result<()> {
        validate_preferences(&patch)?;
        let transaction = self.connection.transaction().map_err(message)?;
        repositories::preferences::update(&transaction, patch)?;
        transaction.commit().map_err(message)
    }
}
