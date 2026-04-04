use crate::actions::ActionStore;
use crate::admin::Panel;
use crate::auth::AuthService;
use crate::config::{validate_admin_bind_addr, AdminError, AppConfig};
use crate::pairing::PairingService;
use crate::transport::http;

use axum::Router;

pub struct App {
    pub config: AppConfig,
    pub panel: Panel,
    pub actions: ActionStore,
    pub pairing: PairingService,
    pub auth: AuthService,
}

impl App {
    pub fn try_new(config: AppConfig) -> Result<Self, AdminError> {
        validate_admin_bind_addr(&config.admin_bind_addr)?;
        let panel = Panel::from_config(&config.panel);
        let actions = ActionStore::new(
            config
                .actions
                .iter()
                .filter(|action| panel.includes_section(&action.section))
                .cloned()
                .collect(),
        );
        let pairing = PairingService::new();
        let auth = AuthService::new(pairing.devices());
        Ok(Self {
            config,
            panel,
            actions,
            pairing,
            auth,
        })
    }

    pub fn from_default() -> Self {
        Self::try_new(AppConfig::default()).expect("default config should be valid")
    }

    pub fn router(&self) -> Router {
        let pairing = self.pairing.clone();
        let auth = self.auth.clone();
        let panel = self.panel.clone();
        let actions = self.actions.clone();

        http::router(pairing, auth, panel, actions)
    }

    pub fn admin_bind_addr(&self) -> &str {
        &self.config.admin_bind_addr
    }
}
