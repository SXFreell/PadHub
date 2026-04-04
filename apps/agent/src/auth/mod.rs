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

    pub async fn list_devices(&self) -> Vec<(String, BoundDevice)> {
        let devices = self.devices.read().await;
        devices
            .iter()
            .map(|(_, device)| (device.device_id.clone(), device.clone()))
            .collect()
    }

    pub async fn remove_device(&self, device_id: &str) -> bool {
        let mut devices = self.devices.write().await;
        let token = devices
            .iter()
            .find(|(_, device)| device.device_id == device_id)
            .map(|(token, _)| token.clone());

        match token {
            Some(token) => devices.remove(&token).is_some(),
            None => false,
        }
    }
}
