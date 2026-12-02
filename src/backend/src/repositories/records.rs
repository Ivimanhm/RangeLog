use crate::models::PhotoReference;

// Los repositorios devuelven filas de datos sin leer archivos ni construir imágenes.
pub(crate) struct SessionRecord {
    pub id: String,
    pub date: String,
    pub distance: f64,
    pub notes: String,
}

pub(crate) struct TargetRecord {
    pub id: String,
    pub score: i64,
    pub shots: Vec<u8>,
    pub photo: Option<PhotoReference>,
}
