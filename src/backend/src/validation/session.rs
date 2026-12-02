use std::collections::HashSet;

use crate::{error::Result, models::Session};

use super::date::valid_date;

pub(crate) fn validate_session(session: &Session) -> Result<()> {
    if session.id.is_empty()
        || session.id.len() > 100
        || !valid_date(&session.date)
        || !session.distance.is_finite()
        || !(0.0..=5000.0).contains(&session.distance)
        || session.notes.len() > 80000
        || session.targets.is_empty()
        || session.targets.len() > 100
    {
        return Err("La sesión contiene datos no válidos.".into());
    }
    let mut ids = HashSet::new();
    for target in &session.targets {
        if target.id.is_empty()
            || target.id.len() > 100
            || !ids.insert(&target.id)
            || !(0..=100000).contains(&target.score)
            || target.shots.len() > 100000
            || target.shots.iter().any(|score| *score > 10)
        {
            return Err("La puntuación de una diana no es válida.".into());
        }
        if let Some(photo) = &target.photo {
            if !["image/jpeg", "image/png", "image/webp"].contains(&photo.mime.as_str())
                || photo.data.len() > 14_000_000
                || photo.name.len() > 1000
            {
                return Err("La fotografía no es válida.".into());
            }
        }
    }
    Ok(())
}
