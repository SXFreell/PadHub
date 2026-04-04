#[derive(Debug, Clone)]
pub struct Session {
    device_id: String,
    alive: bool,
}

impl Session {
    pub fn new(device_id: impl Into<String>) -> Self {
        Self {
            device_id: device_id.into(),
            alive: false,
        }
    }

    pub fn mark_heartbeat(&mut self) {
        self.alive = true;
    }

    pub fn is_alive(&self) -> bool {
        self.alive
    }

    pub fn device_id(&self) -> &str {
        &self.device_id
    }
}
