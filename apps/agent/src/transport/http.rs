use axum::{
    extract::{Extension, Json},
    http::{HeaderMap, StatusCode},
    response::{Html, IntoResponse},
    routing::{get, post},
    Router,
};
use serde::{Deserialize, Serialize};

use crate::admin::Panel;
use crate::auth::AuthService;
use crate::discovery::{device_info_response, DeviceInfoResponse};
use crate::pairing::PairingService;

static ADMIN_INDEX: &str = include_str!("../../../admin-ui/dist/index.html");

#[derive(Deserialize)]
struct StartPairingRequest {
    device_name: String,
}

#[derive(Serialize)]
struct StartPairingResponse {
    session_id: String,
    code: String,
}

#[derive(Deserialize)]
struct ConfirmPairingRequest {
    session_id: String,
    code: String,
}

#[derive(Serialize)]
struct ConfirmPairingResponse {
    device_token: String,
}

#[derive(Serialize)]
struct CatalogResponse {
    items: Vec<String>,
}

#[derive(Serialize)]
struct AdminOverviewResponse {
    status: String,
    agent_version: String,
}

#[derive(Serialize)]
struct ErrorResponse {
    message: String,
}

pub fn router(pairing: PairingService, auth: AuthService, panel: Panel) -> Router {
    Router::new()
        .route("/", get(admin_index))
        .route("/api/pairing/start", post(start_pairing))
        .route("/api/pairing/confirm", post(confirm_pairing))
        .route("/api/catalog", get(catalog))
        .route("/api/admin/overview", get(admin_overview))
        .route("/api/device-info", get(device_info))
        .layer(Extension(pairing))
        .layer(Extension(auth))
        .layer(Extension(panel))
}

async fn admin_index() -> Html<&'static str> {
    Html(ADMIN_INDEX)
}

async fn start_pairing(
    Extension(pairing): Extension<PairingService>,
    Json(payload): Json<StartPairingRequest>,
) -> impl IntoResponse {
    let session = pairing.start_pairing(&payload.device_name).await;
    (
        StatusCode::CREATED,
        Json(StartPairingResponse {
            session_id: session.session_id,
            code: session.code,
        }),
    )
}

async fn confirm_pairing(
    Extension(pairing): Extension<PairingService>,
    Json(payload): Json<ConfirmPairingRequest>,
) -> Result<Json<ConfirmPairingResponse>, (StatusCode, Json<ErrorResponse>)> {
    match pairing
        .confirm_pairing(&payload.session_id, &payload.code)
        .await
    {
        Some(device) => Ok(Json(ConfirmPairingResponse {
            device_token: device.device_token,
        })),
        None => Err((
            StatusCode::BAD_REQUEST,
            Json(ErrorResponse {
                message: "invalid session or code".to_string(),
            }),
        )),
    }
}

async fn catalog(
    Extension(auth): Extension<AuthService>,
    Extension(panel): Extension<Panel>,
    headers: HeaderMap,
) -> Result<Json<CatalogResponse>, (StatusCode, Json<ErrorResponse>)> {
    let token = headers
        .get(axum::http::header::AUTHORIZATION)
        .and_then(|value| value.to_str().ok())
        .and_then(|value| value.strip_prefix("Bearer ").map(|t| t.to_string()));

    if let Some(token) = token {
        if auth.authorize(&token).await.is_some() {
            return Ok(Json(CatalogResponse {
                items: panel.sections.clone(),
            }));
        }
    }

    Err((
        StatusCode::UNAUTHORIZED,
        Json(ErrorResponse {
            message: "unauthorized".to_string(),
        }),
    ))
}

async fn admin_overview() -> Json<AdminOverviewResponse> {
    Json(AdminOverviewResponse {
        status: "ok".to_string(),
        agent_version: env!("CARGO_PKG_VERSION").to_string(),
    })
}

async fn device_info() -> Json<DeviceInfoResponse> {
    Json(device_info_response("PadHub Desktop", "1"))
}
