use std::sync::Mutex;

use crate::{error::Result, services::AppService};

pub(crate) struct AppState {
    service: Mutex<AppService>,
}

impl AppState {
    pub fn new(service: AppService) -> Self {
        Self {
            service: Mutex::new(service),
        }
    }

    pub fn with_service<T>(
        &self,
        operation: impl FnOnce(&mut AppService) -> Result<T>,
    ) -> Result<T> {
        let mut service = self
            .service
            .lock()
            .map_err(|_| "El almacenamiento no está disponible.".to_string())?;
        operation(&mut service)
    }
}
