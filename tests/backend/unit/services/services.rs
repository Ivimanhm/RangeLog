#[path = "../../shared/mod.rs"]
mod common;

use std::{collections::BTreeSet, fs};

use base64::{engine::general_purpose::STANDARD, Engine};
use rangelog_lib::{
    models::{AppData, Preferences},
    services::AppService,
};
use rusqlite::Connection;
use serde_json::json;

use common::{session, TestDirectory};

#[test]
fn renewal_date_survives_reopening_and_can_be_cleared() {
    let directory = TestDirectory::new();
    {
        let mut service = AppService::open(directory.path()).unwrap();
        service
            .set_preferences(Preferences::from_iter([(
                "licenseRenewalDate".into(),
                json!("2030-01-15"),
            )]))
            .unwrap();
    }
    let mut service = AppService::open(directory.path()).unwrap();
    assert_eq!(
        service.load_state().unwrap().preferences["licenseRenewalDate"],
        json!("2030-01-15")
    );
    service
        .set_preferences(Preferences::from_iter([(
            "licenseRenewalDate".into(),
            json!(null),
        )]))
        .unwrap();
    drop(service);
    let service = AppService::open(directory.path()).unwrap();
    assert!(service.load_state().unwrap().preferences["licenseRenewalDate"].is_null());
}

#[test]
fn restoring_a_backup_keeps_renewal_but_discards_transient_preferences() {
    let directory = TestDirectory::new();
    let mut service = AppService::open(directory.path()).unwrap();
    let restored = session("restored-renewal", "2026-11-30", 50);
    service
        .restore_backup(AppData {
            sessions: vec![restored.clone()],
            preferences: Preferences::from_iter([
                ("licenseRenewalDate".into(), json!("2032-02-29")),
                ("shots".into(), json!([10])),
                ("draft".into(), json!(restored)),
            ]),
        })
        .unwrap();
    drop(service);
    let service = AppService::open(directory.path()).unwrap();
    let loaded = service.load_state().unwrap();
    assert_eq!(
        loaded.preferences,
        Preferences::from_iter([("licenseRenewalDate".into(), json!("2032-02-29"))])
    );
    assert_eq!(loaded.sessions.len(), 1);
}

#[test]
fn invalid_renewal_dates_do_not_replace_existing_data() {
    let directory = TestDirectory::new();
    let mut service = AppService::open(directory.path()).unwrap();
    let original = session("original-renewal", "2026-11-30", 19);
    service.save_session(&original).unwrap();
    service
        .set_preferences(Preferences::from_iter([(
            "licenseRenewalDate".into(),
            json!("2030-01-15"),
        )]))
        .unwrap();
    for invalid in [
        json!("2030-02-29"),
        json!("2030-04-31"),
        json!(true),
        json!(2030),
        json!("0000-01-01"),
    ] {
        let preferences = Preferences::from_iter([("licenseRenewalDate".into(), invalid)]);
        assert!(service.set_preferences(preferences.clone()).is_err());
        assert!(service
            .restore_backup(AppData {
                sessions: vec![],
                preferences
            })
            .is_err());
        let loaded = service.load_state().unwrap();
        assert_eq!(
            loaded.preferences["licenseRenewalDate"],
            json!("2030-01-15")
        );
        assert_eq!(
            serde_json::to_value(loaded.sessions).unwrap(),
            json!([original])
        );
    }
}

fn photo_files(directory: &TestDirectory) -> BTreeSet<String> {
    fs::read_dir(directory.path().join("photos"))
        .unwrap()
        .map(|entry| entry.unwrap().file_name().to_string_lossy().into_owned())
        .collect()
}

#[test]
fn sessions_photos_and_preferences_survive_reopening() {
    let directory = TestDirectory::new();
    let first = session("first", "2026-11-29", 19);
    let mut second = session("second", "2026-11-30", 92);
    second
        .targets
        .push(session("another", "2026-11-30", 88).targets.remove(0));
    {
        let mut service = AppService::open(directory.path()).unwrap();
        service.save_session(&first).unwrap();
        service.save_session(&second).unwrap();
        service
            .set_preferences(Preferences::from_iter([("shots".into(), json!([10, 9]))]))
            .unwrap();
    }
    let service = AppService::open(directory.path()).unwrap();
    let loaded = service.load_state().unwrap();
    assert_eq!(
        serde_json::to_value(&loaded.sessions).unwrap(),
        json!([second, first])
    );
    assert_eq!(loaded.preferences["shots"], json!([10, 9]));
    assert_eq!(photo_files(&directory).len(), 3);
}

#[test]
fn editing_replaces_targets_and_removes_only_unreferenced_photos() {
    let directory = TestDirectory::new();
    let mut service = AppService::open(directory.path()).unwrap();
    let mut edited = session("edited", "2026-11-30", 19);
    edited
        .targets
        .push(session("removed", "2026-11-30", 8).targets.remove(0));
    service.save_session(&edited).unwrap();
    let untouched = session("untouched", "2026-11-29", 90);
    service.save_session(&untouched).unwrap();
    edited.targets.truncate(1);
    edited.targets[0].photo = None;
    edited.targets[0].score = 96;
    edited.notes = "Sesión editada".into();
    service.save_session(&edited).unwrap();
    let loaded = service.load_state().unwrap();
    assert_eq!(
        serde_json::to_value(loaded.sessions).unwrap(),
        json!([edited, untouched])
    );
    assert_eq!(photo_files(&directory).len(), 1);
}

#[test]
fn deleting_a_session_preserves_other_sessions_and_their_photos() {
    let directory = TestDirectory::new();
    let mut service = AppService::open(directory.path()).unwrap();
    service
        .save_session(&session("removed", "2026-11-30", 19))
        .unwrap();
    let kept = session("kept", "2026-11-29", 90);
    service.save_session(&kept).unwrap();
    service.delete_session("removed").unwrap();
    assert_eq!(
        serde_json::to_value(service.load_state().unwrap().sessions).unwrap(),
        json!([kept])
    );
    assert_eq!(photo_files(&directory).len(), 1);
    service.delete_session("does-not-exist").unwrap();
    assert_eq!(photo_files(&directory).len(), 1);
}

#[test]
fn a_failed_save_rolls_back_rows_and_new_photo_files() {
    let directory = TestDirectory::new();
    let mut service = AppService::open(directory.path()).unwrap();
    let original = session("original", "2026-11-30", 19);
    service.save_session(&original).unwrap();
    let previous_files = photo_files(&directory);
    let mut replacement = original.clone();
    replacement.notes = "No debe guardarse".into();
    let mut invalid = session("invalid", "2026-11-30", 10).targets.remove(0);
    invalid.photo.as_mut().unwrap().data = "invalid".into();
    replacement.targets.push(invalid);
    // La primera foto llega a escribirse antes de fallar la segunda.
    assert!(service.save_session(&replacement).is_err());
    assert_eq!(
        serde_json::to_value(service.load_state().unwrap().sessions).unwrap(),
        json!([original])
    );
    assert_eq!(photo_files(&directory), previous_files);
}

#[test]
fn restoring_a_backup_replaces_data_and_clears_transient_preferences() {
    let directory = TestDirectory::new();
    let mut service = AppService::open(directory.path()).unwrap();
    service
        .save_session(&session("old", "2026-11-29", 19))
        .unwrap();
    service
        .set_preferences(Preferences::from_iter([("shots".into(), json!([10, 9]))]))
        .unwrap();
    let restored = session("restored", "2026-11-30", 95);
    service
        .restore_backup(AppData {
            sessions: vec![restored.clone()],
            preferences: Preferences::from_iter([("draft".into(), json!({"id":"ignored"}))]),
        })
        .unwrap();
    let loaded = service.load_state().unwrap();
    assert_eq!(
        serde_json::to_value(loaded.sessions).unwrap(),
        json!([restored])
    );
    assert!(loaded.preferences.is_empty());
    assert_eq!(photo_files(&directory).len(), 1);
    service.restore_backup(AppData::default()).unwrap();
    assert!(service.load_state().unwrap().sessions.is_empty());
    assert!(photo_files(&directory).is_empty());
}

#[test]
fn a_failed_restore_preserves_sessions_preferences_and_original_photos() {
    let directory = TestDirectory::new();
    let mut service = AppService::open(directory.path()).unwrap();
    service
        .save_session(&session("original", "2026-11-29", 19))
        .unwrap();
    service
        .set_preferences(Preferences::from_iter([("shots".into(), json!([10, 9]))]))
        .unwrap();
    let original = serde_json::to_value(service.load_state().unwrap()).unwrap();
    let original_files = photo_files(&directory);
    let first = session("first", "2026-11-30", 92);
    let mut second = session("second", "2026-11-30", 88);
    // Una colisión entre dianas de distintas sesiones provoca un error SQLite.
    second.targets[0].id = first.targets[0].id.clone();
    assert!(service
        .restore_backup(AppData {
            sessions: vec![first, second],
            preferences: Preferences::new()
        })
        .is_err());
    assert_eq!(
        serde_json::to_value(service.load_state().unwrap()).unwrap(),
        original
    );
    assert_eq!(photo_files(&directory), original_files);
}

#[test]
fn duplicate_sessions_in_a_backup_are_rejected_without_changing_data() {
    let directory = TestDirectory::new();
    let mut service = AppService::open(directory.path()).unwrap();
    let original = session("original", "2026-11-30", 19);
    service.save_session(&original).unwrap();
    let original_files = photo_files(&directory);
    assert!(service
        .restore_backup(AppData {
            sessions: vec![original.clone(), original.clone()],
            preferences: Preferences::new()
        })
        .is_err());
    assert_eq!(
        serde_json::to_value(service.load_state().unwrap().sessions).unwrap(),
        json!([original])
    );
    assert_eq!(photo_files(&directory), original_files);
}

#[test]
fn an_existing_v1_database_and_legacy_photo_paths_are_preserved() {
    let directory = TestDirectory::new();
    fs::create_dir_all(directory.path().join("photos")).unwrap();
    fs::write(
        directory.path().join("photos/legacy.bin"),
        b"diana conservada",
    )
    .unwrap();
    {
        let connection = Connection::open(directory.path().join("rangelog.sqlite")).unwrap();
        connection
            .execute_batch(include_str!(concat!(
                env!("CARGO_MANIFEST_DIR"),
                "/migrations/001_initial.sql"
            )))
            .unwrap();
        connection
            .execute_batch(
                "INSERT INTO sessions VALUES ('legacy','2026-11-30',25,'Sesión antigua');
             INSERT INTO targets VALUES ('legacy-target','legacy',0,19,'[10,9]');
             INSERT INTO photos VALUES ('legacy-target','legacy.bin','original.jpg','image/jpeg');
             INSERT INTO preferences VALUES ('shots','[10,9]');",
            )
            .unwrap();
    }
    let service = AppService::open(directory.path()).unwrap();
    let loaded = service.load_state().unwrap();
    assert_eq!(loaded.sessions[0].notes, "Sesión antigua");
    assert_eq!(loaded.sessions[0].targets[0].score, 19);
    assert_eq!(
        loaded.sessions[0].targets[0].photo.as_ref().unwrap().data,
        format!(
            "data:image/jpeg;base64,{}",
            STANDARD.encode(b"diana conservada")
        )
    );
    assert_eq!(loaded.preferences["shots"], json!([10, 9]));
    assert_eq!(
        photo_files(&directory),
        BTreeSet::from(["legacy.bin".into()])
    );
}

#[test]
fn a_new_database_is_migrated_and_newer_schemas_are_rejected() {
    let directory = TestDirectory::new();
    {
        let service = AppService::open(directory.path()).unwrap();
        assert!(service.load_state().unwrap().sessions.is_empty());
    }
    let connection = Connection::open(directory.path().join("rangelog.sqlite")).unwrap();
    let version: u32 = connection
        .query_row("PRAGMA user_version", [], |row| row.get(0))
        .unwrap();
    assert_eq!(version, 1);
    connection.execute_batch("PRAGMA user_version=2").unwrap();
    assert!(AppService::open(directory.path()).is_err());
    let version: u32 = connection
        .query_row("PRAGMA user_version", [], |row| row.get(0))
        .unwrap();
    assert_eq!(version, 2);
}
