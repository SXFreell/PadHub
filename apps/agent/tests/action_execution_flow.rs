use axum::{
    body::{to_bytes, Body},
    http::{header, Request, StatusCode},
};
use serde_json::{from_slice, Value};
use tower::ServiceExt;

use padhub_agent::App;

async fn pair_device_token(app: &App, device_name: &str) -> String {
    let session = app.pairing.start_pairing(device_name).await;
    app.pairing
        .confirm_pairing(&session.session_id, &session.code)
        .await
        .expect("pairing confirmation should succeed")
        .device_token
}

fn execute_request(action_id: &str, token: Option<&str>) -> Request<Body> {
    let mut builder = Request::builder()
        .method("POST")
        .uri("/api/actions/execute")
        .header("content-type", "application/json");
    if let Some(token) = token {
        builder = builder.header(header::AUTHORIZATION, format!("Bearer {token}"));
    }
    builder
        .body(Body::from(format!(r#"{{"actionId":"{action_id}"}}"#)))
        .unwrap()
}

#[tokio::test]
async fn execute_requires_device_token() {
    let app = App::from_default();
    let response = app
        .router()
        .oneshot(execute_request("volume-mute", None))
        .await
        .unwrap();

    assert_eq!(response.status(), StatusCode::UNAUTHORIZED);
}

#[tokio::test]
async fn rejects_unknown_action_ids_for_authorized_device() {
    let app = App::from_default();
    let token = pair_device_token(&app, "Tablet").await;
    let response = app
        .router()
        .oneshot(execute_request("missing", Some(&token)))
        .await
        .unwrap();

    assert_eq!(response.status(), StatusCode::NOT_FOUND);
}

#[tokio::test]
async fn deleting_device_binding_invalidates_existing_token() {
    let app = App::from_default();
    let token = pair_device_token(&app, "Tablet").await;

    let pre_delete_execute = app
        .router()
        .oneshot(execute_request("volume-mute", Some(&token)))
        .await
        .unwrap();
    assert_eq!(pre_delete_execute.status(), StatusCode::NO_CONTENT);

    let list_response = app
        .router()
        .oneshot(
            Request::builder()
                .method("GET")
                .uri("/api/admin/devices")
                .body(Body::empty())
                .unwrap(),
        )
        .await
        .unwrap();
    assert_eq!(list_response.status(), StatusCode::OK);
    let list_body = to_bytes(list_response.into_body(), usize::MAX).await.unwrap();
    let listed_devices: Value = from_slice(&list_body).unwrap();
    let listed_id = listed_devices
        .get("items")
        .and_then(Value::as_array)
        .and_then(|items| {
            items.iter().find(|item| {
                item.get("deviceName")
                    .and_then(Value::as_str)
                    .map(|name| name == "Tablet")
                    .unwrap_or(false)
            })
        })
        .and_then(|item| item.get("deviceId"))
        .and_then(Value::as_str)
        .expect("device id should be returned by list api");
    assert_ne!(listed_id, token);

    let delete_response = app
        .router()
        .oneshot(
            Request::builder()
                .method("DELETE")
                .uri(format!("/api/admin/devices/{listed_id}"))
                .body(Body::empty())
                .unwrap(),
        )
        .await
        .unwrap();
    assert_eq!(delete_response.status(), StatusCode::NO_CONTENT);

    let post_delete_execute = app
        .router()
        .oneshot(execute_request("volume-mute", Some(&token)))
        .await
        .unwrap();
    assert_eq!(post_delete_execute.status(), StatusCode::UNAUTHORIZED);
}
