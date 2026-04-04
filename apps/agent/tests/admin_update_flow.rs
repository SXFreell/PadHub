use padhub_agent::config::{normalize_panel_sections, ConfigError};

#[test]
fn admin_update_flow_accepts_default_panel_sections_in_fixed_order() {
    let sections = vec![
        "volume".to_string(),
        "media".to_string(),
        "apps".to_string(),
        "shortcuts".to_string(),
    ];

    let normalized = normalize_panel_sections(sections.clone()).unwrap();
    assert_eq!(normalized, sections);
}

#[test]
fn admin_update_flow_rejects_non_default_panel_sections() {
    let sections = vec![
        "media".to_string(),
        "volume".to_string(),
        "apps".to_string(),
        "shortcuts".to_string(),
    ];

    let err = normalize_panel_sections(sections).unwrap_err();
    assert!(matches!(err, ConfigError::InvalidPanelSections));
}
