use std::sync::Arc;

use tokio::sync::RwLock;

use crate::config::DeviceActionConfig;

#[derive(Clone)]
pub struct ActionStore {
    actions: Arc<RwLock<Vec<DeviceActionConfig>>>,
}

impl ActionStore {
    pub fn new(actions: Vec<DeviceActionConfig>) -> Self {
        Self {
            actions: Arc::new(RwLock::new(actions)),
        }
    }

    pub async fn get(&self, action_id: &str) -> Option<DeviceActionConfig> {
        let actions = self.actions.read().await;
        actions.iter().find(|action| action.id == action_id).cloned()
    }
}
