pub mod actions;
pub mod admin;
pub mod app;
pub mod auth;
pub mod config;
pub mod discovery;
pub mod pairing;
pub mod platform;
pub mod transport;

pub use actions::ActionStore;
pub use admin::Panel;
pub use app::App;
pub use auth::AuthService;
pub use config::{validate_admin_bind_addr, AdminError, AppConfig};
pub use discovery::{device_info_response, DeviceInfoResponse};
pub use pairing::{BoundDevice, PairingService, PairingSession};
pub use platform::{supported_capabilities, SupportedCapabilities};
