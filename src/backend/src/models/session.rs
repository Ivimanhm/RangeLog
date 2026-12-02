use serde::{Deserialize, Serialize};

use super::Target;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Session {
    pub id: String,
    pub date: String,
    pub distance: f64,
    pub notes: String,
    pub targets: Vec<Target>,
}
