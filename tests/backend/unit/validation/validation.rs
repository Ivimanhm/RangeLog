#[path = "../../shared/mod.rs"]
mod common;

use common::{session, TestDirectory};
use rangelog_lib::services::AppService;

#[test]
fn calendar_dates_keep_leap_year_rules() {
    let directory = TestDirectory::new();
    let mut service = AppService::open(directory.path()).unwrap();
    let mut sample = session("date", "2026-11-30", 0);
    sample.targets[0].photo = None;
    for date in ["2024-02-29", "2000-02-29", "2026-12-31"] {
        sample.date = date.into();
        assert!(service.save_session(&sample).is_ok(), "{date}");
    }
    for date in [
        "2026-02-31",
        "1900-02-29",
        "2026-13-01",
        "2026-00-01",
        "2026-01-00",
        "0000-01-01",
    ] {
        sample.date = date.into();
        assert!(service.save_session(&sample).is_err(), "{date}");
    }
}

#[test]
fn invalid_distances_and_empty_targets_are_rejected() {
    let directory = TestDirectory::new();
    let mut service = AppService::open(directory.path()).unwrap();
    for distance in [-1., 5000.5, f64::NAN, f64::INFINITY] {
        let mut sample = session("distance", "2026-11-30", 19);
        sample.distance = distance;
        assert!(service.save_session(&sample).is_err());
    }
    let mut sample = session("empty", "2026-11-30", 0);
    sample.targets.clear();
    assert!(service.save_session(&sample).is_err());
    assert!(service.load_state().unwrap().sessions.is_empty());
}

#[test]
fn invalid_scores_shots_duplicate_targets_and_photo_types_are_rejected() {
    let directory = TestDirectory::new();
    let mut service = AppService::open(directory.path()).unwrap();
    for score in [-1, 100001] {
        assert!(service
            .save_session(&session("score", "2026-11-30", score))
            .is_err());
    }
    let mut sample = session("shots", "2026-11-30", 19);
    sample.targets[0].shots = vec![11];
    assert!(service.save_session(&sample).is_err());
    sample.targets[0].shots.clear();
    sample.targets.push(sample.targets[0].clone());
    assert!(service.save_session(&sample).is_err());
    sample.targets.truncate(1);
    sample.targets[0].photo.as_mut().unwrap().mime = "image/svg+xml".into();
    assert!(service.save_session(&sample).is_err());
    sample.targets[0].photo = None;
    sample.targets[0].score = 0;
    service.save_session(&sample).unwrap();
    assert_eq!(
        service.load_state().unwrap().sessions[0].targets[0].score,
        0
    );
}
