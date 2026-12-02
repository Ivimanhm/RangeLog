use std::path::Path;

use rusqlite::{Connection, Transaction};

use crate::{
    database,
    error::{message, Result},
    repositories,
    storage::{PhotoBatch, PhotoStore},
};

/// Coordina los casos de uso y la confirmación conjunta de SQLite y fotos nuevas.
pub struct AppService {
    pub(super) connection: Connection,
    pub(super) photos: PhotoStore,
}

impl AppService {
    pub fn open(directory: &Path) -> Result<Self> {
        let photos = PhotoStore::new(directory)?;
        let connection = database::open(directory)?;
        Ok(Self { connection, photos })
    }

    pub(super) fn transaction(
        &mut self,
        operation: impl FnOnce(&Transaction<'_>, &PhotoStore, &mut PhotoBatch) -> Result<()>,
    ) -> Result<()> {
        let mut created = PhotoBatch::default();
        let transaction = self.connection.transaction().map_err(message)?;
        operation(&transaction, &self.photos, &mut created)?;
        transaction.commit().map_err(message)?;
        created.commit();
        self.cleanup_photos();
        Ok(())
    }

    pub(super) fn cleanup_photos(&self) {
        // Nunca limpiar archivos antiguos antes de confirmar la transacción.
        if let Ok(referenced) = repositories::photos::referenced_paths(&self.connection) {
            self.photos.cleanup(&referenced);
        }
    }
}
