use std::{fs, path::PathBuf};

// El lote conserva solo las rutas de archivos creados por la operación actual.
#[derive(Default)]
pub(crate) struct PhotoBatch {
    created: Vec<PathBuf>,
    committed: bool,
}

impl PhotoBatch {
    pub(super) fn track(&mut self, path: PathBuf) {
        self.created.push(path);
    }

    pub(crate) fn commit(mut self) {
        self.committed = true;
    }
}

impl Drop for PhotoBatch {
    fn drop(&mut self) {
        if !self.committed {
            for path in &self.created {
                let _ = fs::remove_file(path);
            }
        }
    }
}
