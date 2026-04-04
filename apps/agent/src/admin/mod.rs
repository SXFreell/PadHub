use crate::config::{normalize_panel_sections, ConfigError, PanelConfig};

#[derive(Debug, Clone)]
pub struct Panel {
    pub sections: Vec<String>,
}

impl Panel {
    pub fn from_config(config: &PanelConfig) -> Self {
        let sections =
            normalize_panel_sections(config.sections.clone()).unwrap_or_else(|_| PanelConfig::default().sections);

        Self {
            sections,
        }
    }

    pub fn update_sections(&mut self, sections: Vec<String>) -> Result<(), ConfigError> {
        self.sections = normalize_panel_sections(sections)?;
        Ok(())
    }

    pub fn includes_section(&self, section: &str) -> bool {
        self.sections.iter().any(|item| item == section)
    }
}
