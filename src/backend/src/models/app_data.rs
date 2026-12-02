use serde::{Deserialize, Serialize};
use serde_json::{Map, Value};

use super::Session;

pub type Preferences = Map<String, Value>;

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
pub struct AppData {
    pub sessions: Vec<Session>,
    pub preferences: Preferences,
}
