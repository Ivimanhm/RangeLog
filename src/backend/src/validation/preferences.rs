use crate::{error::Result, models::Preferences};
use serde_json::Value;

use super::date::valid_date;

pub(crate) fn validate_preferences(preferences: &Preferences) -> Result<()> {
    match preferences.get("licenseRenewalDate") {
        None | Some(Value::Null) => Ok(()),
        Some(Value::String(date)) if valid_date(date) => Ok(()),
        _ => Err("La fecha de renovación no es válida.".into()),
    }
}

pub(crate) fn backup_preferences(preferences: &Preferences) -> Result<Preferences> {
    validate_preferences(preferences)?;
    let mut persistent = Preferences::new();
    if let Some(Value::String(date)) = preferences.get("licenseRenewalDate") {
        persistent.insert("licenseRenewalDate".into(), Value::String(date.clone()));
    }
    Ok(persistent)
}
