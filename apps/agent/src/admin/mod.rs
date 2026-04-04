use crate::config::{normalize_panel_sections, ConfigError, PanelConfig};
use std::sync::{Arc, RwLock};

#[derive(Debug, Clone)]
pub struct Panel {
    sections: Arc<RwLock<Vec<String>>>,
}

impl Panel {
    pub fn from_config(config: &PanelConfig) -> Self {
        let sections =
            normalize_panel_sections(config.sections.clone()).unwrap_or_else(|_| PanelConfig::default().sections);

        Self {
            sections: Arc::new(RwLock::new(sections)),
        }
    }

    pub fn update_sections(&self, sections: Vec<String>) -> Result<(), ConfigError> {
        *self.sections.write().unwrap() = normalize_panel_sections(sections)?;
        Ok(())
    }

    pub fn includes_section(&self, section: &str) -> bool {
        self.sections.read().unwrap().iter().any(|item| item == section)
    }

    pub fn sections(&self) -> Vec<String> {
        self.sections.read().unwrap().clone()
    }
}
