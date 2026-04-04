use axum::{body::Body, http::Request};
use tower::ServiceExt;

use padhub_agent::App;

#[tokio::test]
async fn serves_embedded_admin_index_for_root_path() {
    let app = App::from_default();
    let response = app
        .router()
        .oneshot(Request::builder().uri("/").body(Body::empty()).unwrap())
        .await
        .unwrap();

    assert_eq!(response.status(), 200);
}
