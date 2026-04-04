use axum::{
    extract::{Extension, Json, OriginalUri, Path},
    http::{HeaderMap, StatusCode},
    response::{Html, IntoResponse, Response},
    routing::{delete, get, post},
    Router,
};
use include_dir::{include_dir, Dir};
use serde::{Deserialize, Serialize};

use crate::actions::ActionStore;
use crate::admin::Panel;
use crate::auth::AuthService;
use crate::discovery::{device_info_response, DeviceInfoResponse};
use crate::pairing::PairingService;

static ADMIN_UI_DIST: Dir<'_> = include_dir!("$CARGO_MANIFEST_DIR/../admin-ui/dist");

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
#[serde(rename_all = "camelCase")]
struct AdminDevice {
    device_id: String,
    device_name: String,
}

#[derive(Serialize)]
struct AdminDevicesResponse {
    items: Vec<AdminDevice>,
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

#[derive(Deserialize)]
struct UpdatePanelLayoutRequest {
    sections: Vec<String>,
}

#[derive(Deserialize)]
struct ExecuteActionRequest {
    #[serde(rename = "actionId")]
    action_id: String,
}

pub fn router(pairing: PairingService, auth: AuthService, panel: Panel, actions: ActionStore) -> Router {
    Router::new()
        .route("/", get(admin_index))
        .route("/assets/*path", get(admin_asset))
        .route("/api/pairing/start", post(start_pairing))
        .route("/api/pairing/confirm", post(confirm_pairing))
        .route("/api/actions/execute", post(execute_action))
        .route("/api/catalog", get(catalog))
        .route("/api/admin/overview", get(admin_overview))
        .route("/api/admin/devices", get(admin_devices))
        .route("/api/admin/devices/:device_id", delete(delete_admin_device))
        .route("/api/admin/panel/layout", axum::routing::put(update_panel_layout))
        .route("/api/device-info", get(device_info))
        .fallback(get(admin_fallback))
        .layer(Extension(pairing))
        .layer(Extension(auth))
        .layer(Extension(panel))
        .layer(Extension(actions))
}

async fn admin_index() -> Result<Html<String>, StatusCode> {
    let index = ADMIN_UI_DIST
        .get_file("index.html")
        .and_then(|file| file.contents_utf8())
        .ok_or(StatusCode::INTERNAL_SERVER_ERROR)?;

    Ok(Html(index.to_string()))
}

async fn admin_asset(axum::extract::Path(path): axum::extract::Path<String>) -> Result<Response, StatusCode> {
    let asset_path = format!("assets/{path}");
    let file = ADMIN_UI_DIST
        .get_file(asset_path.as_str())
        .ok_or(StatusCode::NOT_FOUND)?;

    let content_type = if path.ends_with(".js") {
        "text/javascript; charset=utf-8"
    } else if path.ends_with(".css") {
        "text/css; charset=utf-8"
    } else if path.ends_with(".svg") {
        "image/svg+xml"
    } else if path.ends_with(".png") {
        "image/png"
    } else if path.ends_with(".ico") {
        "image/x-icon"
    } else if path.ends_with(".woff2") {
        "font/woff2"
    } else if path.ends_with(".map") {
        "application/json"
    } else {
        "application/octet-stream"
    };

    Ok((
        [(axum::http::header::CONTENT_TYPE, content_type)],
        file.contents().to_vec(),
    )
        .into_response())
}

async fn admin_spa() -> Result<Html<String>, StatusCode> {
    admin_index().await
}

async fn admin_fallback(OriginalUri(uri): OriginalUri) -> Result<Html<String>, StatusCode> {
    if uri.path() == "/api" || uri.path().starts_with("/api/") {
        return Err(StatusCode::NOT_FOUND);
    }

    admin_spa().await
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
    if let Some(token) = bearer_token(&headers) {
        if auth.authorize(token).await.is_some() {
            return Ok(Json(CatalogResponse { items: panel.sections() }));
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

async fn update_panel_layout(
    Extension(panel): Extension<Panel>,
    Json(payload): Json<UpdatePanelLayoutRequest>,
) -> Result<StatusCode, (StatusCode, Json<ErrorResponse>)> {
    panel
        .update_sections(payload.sections)
        .map(|_| StatusCode::NO_CONTENT)
        .map_err(|_| {
            (
                StatusCode::BAD_REQUEST,
                Json(ErrorResponse {
                    message: "invalid panel sections".to_string(),
                }),
            )
        })
}

async fn execute_action(
    Extension(auth): Extension<AuthService>,
    Extension(actions): Extension<ActionStore>,
    headers: HeaderMap,
    Json(payload): Json<ExecuteActionRequest>,
) -> Result<StatusCode, (StatusCode, Json<ErrorResponse>)> {
    let Some(token) = bearer_token(&headers) else {
        return Err((
            StatusCode::UNAUTHORIZED,
            Json(ErrorResponse {
                message: "unauthorized".to_string(),
            }),
        ));
    };

    if auth.authorize(token).await.is_none() {
        return Err((
            StatusCode::UNAUTHORIZED,
            Json(ErrorResponse {
                message: "unauthorized".to_string(),
            }),
        ));
    }

    match actions.get(&payload.action_id).await {
        Some(_) => Ok(StatusCode::NO_CONTENT),
        None => Err((
            StatusCode::NOT_FOUND,
            Json(ErrorResponse {
                message: "action not found".to_string(),
            }),
        )),
    }
}

async fn admin_devices(
    Extension(auth): Extension<AuthService>,
) -> Result<Json<AdminDevicesResponse>, (StatusCode, Json<ErrorResponse>)> {
    let items = auth
        .list_devices()
        .await
        .into_iter()
        .map(|(device_id, device)| AdminDevice {
            device_id,
            device_name: device.device_name,
        })
        .collect();
    Ok(Json(AdminDevicesResponse { items }))
}

async fn delete_admin_device(
    Extension(auth): Extension<AuthService>,
    Path(device_id): Path<String>,
) -> Result<StatusCode, (StatusCode, Json<ErrorResponse>)> {
    if auth.remove_device(&device_id).await {
        return Ok(StatusCode::NO_CONTENT);
    }

    Err((
        StatusCode::NOT_FOUND,
        Json(ErrorResponse {
            message: "device not found".to_string(),
        }),
    ))
}

fn bearer_token(headers: &HeaderMap) -> Option<&str> {
    headers
        .get(axum::http::header::AUTHORIZATION)
        .and_then(|value| value.to_str().ok())
        .and_then(|value| value.strip_prefix("Bearer "))
}

async fn device_info() -> Json<DeviceInfoResponse> {
    Json(device_info_response("PadHub Desktop", "1"))
}
