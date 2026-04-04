use crate::admin::Panel;
use crate::config::{validate_admin_bind_addr, AdminError, AppConfig};

pub struct App {
    pub config: AppConfig,
    pub panel: Panel,
}

impl App {
    pub fn try_new(config: AppConfig) -> Result<Self, AdminError> {
        validate_admin_bind_addr(&config.admin_bind_addr)?;
        let panel = Panel::from_config(&config.panel);
        Ok(Self { config, panel })
    }

    pub fn from_default() -> Self {
        Self::try_new(AppConfig::default()).expect("default config should be valid")
    }
}
