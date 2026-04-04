use axum::{
    body::Body,
    http::{Request, StatusCode},
};
use tower::ServiceExt;

use padhub_agent::App;

#[tokio::test]
async fn rejects_unknown_action_ids() {
    let app = App::from_default();
    let response = app
        .router()
        .oneshot(
            Request::builder()
                .method("POST")
                .uri("/api/actions/execute")
                .header("content-type", "application/json")
                .body(Body::from(r#"{"actionId":"missing"}"#))
                .unwrap(),
        )
        .await
        .unwrap();

    assert_eq!(response.status(), StatusCode::NOT_FOUND);
}
