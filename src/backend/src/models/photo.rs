use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Photo {
    pub data: String,
    pub name: String,
    pub mime: String,
}

// Referencia interna persistida; no forma parte del JSON enviado al frontend.
pub(crate) struct PhotoReference {
    pub path: String,
    pub name: String,
    pub mime: String,
}
