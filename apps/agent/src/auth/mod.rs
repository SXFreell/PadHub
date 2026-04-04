use std::{collections::HashMap, sync::Arc};

use tokio::sync::RwLock;

use crate::pairing::BoundDevice;

#[derive(Clone)]
pub struct AuthService {
    devices: Arc<RwLock<HashMap<String, BoundDevice>>>,
}

impl AuthService {
    pub fn new(devices: Arc<RwLock<HashMap<String, BoundDevice>>>) -> Self {
        Self { devices }
    }

    pub async fn authorize(&self, token: &str) -> Option<BoundDevice> {
        let devices = self.devices.read().await;
        devices.get(token).cloned()
    }
}
