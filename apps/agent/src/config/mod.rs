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
    pub actions: Vec<DeviceActionConfig>,
}

#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct DeviceActionConfig {
    pub id: String,
    pub label: String,
    pub kind: String,
    pub section: String,
    pub enabled: bool,
    pub sort_order: u32,
    pub command: Option<String>,
    pub path: Option<String>,
    pub args: Vec<String>,
}

impl Default for AppConfig {
    fn default() -> Self {
        Self {
            admin_bind_addr: "127.0.0.1:0".to_string(),
            panel: PanelConfig::default(),
            actions: vec![DeviceActionConfig {
                id: "volume-mute".to_string(),
                label: "切换静音".to_string(),
                kind: "volume".to_string(),
                section: "volume".to_string(),
                enabled: true,
                sort_order: 1,
                command: None,
                path: None,
                args: vec![],
            }],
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

#[derive(Debug)]
pub enum ConfigError {
    InvalidPanelSections,
}

impl fmt::Display for ConfigError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Self::InvalidPanelSections => {
                write!(f, "panel sections must be [volume, media, apps, shortcuts]")
            }
        }
    }
}

impl std::error::Error for ConfigError {}

pub fn normalize_panel_sections(sections: Vec<String>) -> Result<Vec<String>, ConfigError> {
    let expected = vec![
        "volume".to_string(),
        "media".to_string(),
        "apps".to_string(),
        "shortcuts".to_string(),
    ];

    if sections == expected {
        return Ok(sections);
    }

    Err(ConfigError::InvalidPanelSections)
}
