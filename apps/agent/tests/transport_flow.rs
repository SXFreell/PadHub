use axum::body::{to_bytes, Body};
use axum::http::{Request, StatusCode};
use serde_json::from_slice;
use tower::ServiceExt;

use padhub_agent::{
    actions::ActionStore,
    admin::Panel,
    auth::AuthService,
    config::AppConfig,
    discovery::DeviceInfoResponse,
    pairing::PairingService,
    transport::{self, ws::Session},
};

#[derive(serde::Deserialize)]
struct AdminOverviewResponse {
    status: String,
    agent_version: String,
}

#[tokio::test]
async fn device_info_route_returns_protocol_metadata() {
    let config = AppConfig::default();
    let pairing = PairingService::new();
    let auth = AuthService::new(pairing.devices());
    let panel = Panel::from_config(&config.panel);
    let actions = ActionStore::new(config.actions);
    let router = transport::http::router(pairing, auth, panel, actions);

    let request = Request::builder()
        .uri("/api/device-info")
        .body(Body::empty())
        .unwrap();

    let response = router.oneshot(request).await.unwrap();
    assert_eq!(response.status(), StatusCode::OK);

    let body_bytes = to_bytes(response.into_body(), usize::MAX).await.unwrap();
    let info: DeviceInfoResponse = from_slice(&body_bytes).unwrap();
    assert_eq!(info.device_name, "PadHub Desktop");
    assert_eq!(info.protocol_version, "1");
}

#[tokio::test]
async fn admin_overview_route_is_available() {
    let config = AppConfig::default();
    let pairing = PairingService::new();
    let auth = AuthService::new(pairing.devices());
    let panel = Panel::from_config(&config.panel);
    let actions = ActionStore::new(config.actions);
    let router = transport::http::router(pairing, auth, panel, actions);

    let request = Request::builder()
        .uri("/api/admin/overview")
        .body(Body::empty())
        .unwrap();

    let response = router.oneshot(request).await.unwrap();
    assert_eq!(response.status(), StatusCode::OK);

    let body_bytes = to_bytes(response.into_body(), usize::MAX).await.unwrap();
    let overview: AdminOverviewResponse = from_slice(&body_bytes).unwrap();
    assert_eq!(overview.status, "ok");
    assert!(!overview.agent_version.is_empty());
}

#[test]
fn websocket_heartbeat_marks_session_alive() {
    let mut session = Session::new("tablet-1");
    session.mark_heartbeat();
    assert!(session.is_alive());
}
