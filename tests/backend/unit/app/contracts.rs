use rangelog_lib::models::AppData;
use serde_json::json;

#[test]
fn frontend_payloads_keep_the_same_names_and_json_shape() {
    let payload = json!({
        "sessions": [{"id":"s1","date":"2026-11-30","distance":50.0,"notes":"Observación",
            "targets":[{"id":"t1","score":19,"shots":[10,9],
                "photo":{"data":"data:image/jpeg;base64,aGVsbG8=","name":"diana.jpg","mime":"image/jpeg"}}]}],
        "preferences":{"shots":[10,9],"draft":null,"calculatorTarget":"t1"}
    });
    let data: AppData = serde_json::from_value(payload.clone()).unwrap();
    assert_eq!(serde_json::to_value(data).unwrap(), payload);
}
