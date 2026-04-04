use axum::{
    body::{to_bytes, Body},
    http::{header::CONTENT_TYPE, Request, StatusCode},
};
use tower::ServiceExt;

use padhub_agent::{actions::ActionStore, admin::Panel, auth::AuthService, config::AppConfig, pairing::PairingService, transport, App};

#[tokio::test]
async fn serves_embedded_admin_index_for_root_path() {
    let app = App::from_default();
    let response = app
        .router()
        .oneshot(Request::builder().uri("/").body(Body::empty()).unwrap())
        .await
        .unwrap();

    assert_eq!(response.status(), 200);
    assert_eq!(
        response.headers().get(CONTENT_TYPE).unwrap(),
        "text/html; charset=utf-8"
    );

    let body = to_bytes(response.into_body(), usize::MAX).await.unwrap();
    let html = String::from_utf8(body.to_vec()).unwrap();

    assert!(html.contains(r#"<div id="root"></div>"#));
    assert!(html.contains("/assets/"));
}

#[tokio::test]
async fn serves_embedded_admin_assets() {
    let app = App::from_default();
    let index_response = app
        .router()
        .oneshot(Request::builder().uri("/").body(Body::empty()).unwrap())
        .await
        .unwrap();
    let body = to_bytes(index_response.into_body(), usize::MAX).await.unwrap();
    let html = String::from_utf8(body.to_vec()).unwrap();
    let asset_path = html
        .split('"')
        .find(|segment| segment.starts_with("/assets/") && segment.ends_with(".js"))
        .expect("expected embedded javascript asset reference");

    let asset_response = app
        .router()
        .oneshot(
            Request::builder()
                .uri(asset_path)
                .body(Body::empty())
                .unwrap(),
        )
        .await
        .unwrap();

    assert_eq!(asset_response.status(), 200);
    assert_eq!(
        asset_response.headers().get(CONTENT_TYPE).unwrap(),
        "text/javascript; charset=utf-8"
    );

    let asset_body = to_bytes(asset_response.into_body(), usize::MAX).await.unwrap();
    assert!(!asset_body.is_empty());
}

#[tokio::test]
async fn serves_admin_spa_routes_and_panel_layout_endpoint() {
    let config = AppConfig::default();
    let pairing = PairingService::new();
    let auth = AuthService::new(pairing.devices());
    let panel = Panel::from_config(&config.panel);
    let router = transport::http::router(
        pairing,
        auth,
        panel.clone(),
        ActionStore::new(config.actions),
    );

    let spa_response = router
        .clone()
        .oneshot(Request::builder().uri("/settings").body(Body::empty()).unwrap())
        .await
        .unwrap();
    assert_eq!(spa_response.status(), StatusCode::OK);

    let layout_response = router
        .clone()
        .oneshot(
            Request::builder()
                .method("PUT")
                .uri("/api/admin/panel/layout")
                .header(CONTENT_TYPE, "application/json")
                .body(Body::from(
                    r#"{"sections":["volume","media","apps","shortcuts"]}"#,
                ))
                .unwrap(),
        )
        .await
        .unwrap();

    assert_eq!(layout_response.status(), StatusCode::NO_CONTENT);
    assert_eq!(
        panel.sections(),
        vec![
            "volume".to_string(),
            "media".to_string(),
            "apps".to_string(),
            "shortcuts".to_string()
        ]
    );

    let missing_api_response = router
        .clone()
        .oneshot(
            Request::builder()
                .uri("/api/unknown")
                .body(Body::empty())
                .unwrap(),
        )
        .await
        .unwrap();

    assert_eq!(missing_api_response.status(), StatusCode::NOT_FOUND);

    let api_root_response = router
        .oneshot(Request::builder().uri("/api").body(Body::empty()).unwrap())
        .await
        .unwrap();

    assert_eq!(api_root_response.status(), StatusCode::NOT_FOUND);
}
