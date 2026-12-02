use serde::{Deserialize, Serialize};

use super::Photo;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Target {
    pub id: String,
    pub score: i64,
    pub shots: Vec<u8>,
    pub photo: Option<Photo>,
}
