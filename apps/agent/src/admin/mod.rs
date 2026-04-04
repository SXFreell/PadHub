use crate::config::PanelConfig;

#[derive(Debug, Clone)]
pub struct Panel {
    pub sections: Vec<String>,
}

impl Panel {
    pub fn from_config(config: &PanelConfig) -> Self {
        Self {
            sections: config.sections.clone(),
        }
    }
}
