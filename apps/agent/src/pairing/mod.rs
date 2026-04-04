use std::{collections::HashMap, sync::Arc};

use tokio::sync::RwLock;
use uuid::Uuid;

#[derive(Clone, Debug)]
pub struct PairingSession {
    pub session_id: String,
    pub code: String,
    pub device_name: String,
}

#[derive(Clone, Debug)]
pub struct BoundDevice {
    pub device_id: String,
    pub device_name: String,
    pub device_token: String,
}

#[derive(Clone)]
pub struct PairingService {
    sessions: Arc<RwLock<HashMap<String, PairingSession>>>,
    devices: Arc<RwLock<HashMap<String, BoundDevice>>>,
}

impl PairingService {
    pub fn new() -> Self {
        Self {
            sessions: Arc::new(RwLock::new(HashMap::new())),
            devices: Arc::new(RwLock::new(HashMap::new())),
        }
    }

    pub fn devices(&self) -> Arc<RwLock<HashMap<String, BoundDevice>>> {
        self.devices.clone()
    }

    pub async fn start_pairing(&self, device_name: &str) -> PairingSession {
        let session = PairingSession {
            session_id: Uuid::new_v4().to_string(),
            code: Uuid::new_v4().to_string(),
            device_name: device_name.to_string(),
        };

        let mut sessions = self.sessions.write().await;
        sessions.insert(session.session_id.clone(), session.clone());
        session
    }

    pub async fn confirm_pairing(&self, session_id: &str, code: &str) -> Option<BoundDevice> {
        let mut sessions = self.sessions.write().await;
        let should_confirm = match sessions.get(session_id) {
            Some(session) if session.code == code => true,
            _ => false,
        };

        if !should_confirm {
            return None;
        }

        let session = sessions.remove(session_id).unwrap();
        drop(sessions);

        let device_token = Uuid::new_v4().to_string();
        let bound_device = BoundDevice {
            device_id: Uuid::new_v4().to_string(),
            device_name: session.device_name,
            device_token: device_token.clone(),
        };

        let mut devices = self.devices.write().await;
        devices.insert(device_token, bound_device.clone());
        Some(bound_device)
    }
}
