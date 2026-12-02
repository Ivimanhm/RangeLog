use std::{
    fs,
    path::{Path, PathBuf},
};

use rangelog_lib::models::{Photo, Session, Target};

pub struct TestDirectory(PathBuf);

impl TestDirectory {
    pub fn new() -> Self {
        let path = std::env::temp_dir().join(format!("rangelog-test-{}", uuid::Uuid::new_v4()));
        fs::create_dir_all(&path).unwrap();
        Self(path)
    }

    pub fn path(&self) -> &Path {
        &self.0
    }
}

impl Drop for TestDirectory {
    fn drop(&mut self) {
        // El directorio pertenece únicamente a esta prueba y usa un identificador aleatorio.
        fs::remove_dir_all(&self.0).unwrap();
    }
}

pub fn session(id: &str, date: &str, score: i64) -> Session {
    Session {
        id: id.into(), date: date.into(), distance: 50., notes: "Prueba ámbar".into(),
        targets: vec![Target {
            id: format!("{id}-target"), score, shots: vec![10, 9],
            photo: Some(Photo {
                data: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aVCsAAAAASUVORK5CYII=".into(),
                name: "diana.png".into(), mime: "image/png".into(),
            }),
        }],
    }
}
