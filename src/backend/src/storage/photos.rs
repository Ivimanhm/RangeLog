use std::{
    collections::HashSet,
    fs,
    path::{Path, PathBuf},
};

use base64::{engine::general_purpose::STANDARD, Engine};

use super::PhotoBatch;
use crate::{
    error::{message, Result},
    models::{Photo, PhotoReference},
};

pub(crate) struct PhotoStore {
    directory: PathBuf,
}

impl PhotoStore {
    pub(crate) fn new(data_directory: &Path) -> Result<Self> {
        let directory = data_directory.join("photos");
        fs::create_dir_all(&directory).map_err(message)?;
        Ok(Self { directory })
    }

    pub(crate) fn read(&self, photo: PhotoReference) -> Result<Photo> {
        let bytes = fs::read(self.directory.join(photo.path))
            .map_err(|error| format!("No se puede leer una fotografía: {error}"))?;
        Ok(Photo {
            data: format!("data:{};base64,{}", photo.mime, STANDARD.encode(bytes)),
            name: photo.name,
            mime: photo.mime,
        })
    }

    pub(crate) fn write(&self, photo: &Photo, batch: &mut PhotoBatch) -> Result<PhotoReference> {
        let prefix = format!("data:{};base64,", photo.mime);
        let bytes = STANDARD
            .decode(
                photo
                    .data
                    .strip_prefix(&prefix)
                    .ok_or("Formato de imagen incorrecto.")?,
            )
            .map_err(message)?;
        if bytes.is_empty() || bytes.len() > 10_000_000 {
            return Err("La fotografía está vacía o es demasiado grande.".into());
        }
        let name = format!("{}.bin", uuid::Uuid::new_v4());
        let path = self.directory.join(&name);
        // Registrar antes de escribir permite limpiar un archivo parcialmente escrito.
        batch.track(path.clone());
        fs::write(path, bytes).map_err(message)?;
        Ok(PhotoReference {
            path: name,
            name: photo.name.clone(),
            mime: photo.mime.clone(),
        })
    }

    pub(crate) fn cleanup(&self, referenced: &HashSet<String>) {
        if let Ok(entries) = fs::read_dir(&self.directory) {
            for entry in entries.flatten() {
                if !referenced.contains(&entry.file_name().to_string_lossy().to_string()) {
                    let _ = fs::remove_file(entry.path());
                }
            }
        }
    }
}
