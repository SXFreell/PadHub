use serde::{Deserialize, Serialize};
use std::{fmt, net::SocketAddr};

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct PanelConfig {
    pub sections: Vec<String>,
}

impl Default for PanelConfig {
    fn default() -> Self {
        Self {
            sections: vec![
                "volume".to_string(),
                "media".to_string(),
                "apps".to_string(),
                "shortcuts".to_string(),
            ],
        }
    }
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct AppConfig {
    pub admin_bind_addr: String,
    pub panel: PanelConfig,
}

impl Default for AppConfig {
    fn default() -> Self {
        Self {
            admin_bind_addr: "127.0.0.1:0".to_string(),
            panel: PanelConfig::default(),
        }
    }
}

#[derive(Debug)]
pub enum AdminError {
    LoopbackRequired,
}

impl fmt::Display for AdminError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "loopback address required for admin interface")
    }
}

impl std::error::Error for AdminError {}

pub fn validate_admin_bind_addr(addr: &str) -> Result<(), AdminError> {
    let socket_addr: SocketAddr = addr.parse().map_err(|_| AdminError::LoopbackRequired)?;
    if socket_addr.ip().is_loopback() {
        Ok(())
    } else {
        Err(AdminError::LoopbackRequired)
    }
}
