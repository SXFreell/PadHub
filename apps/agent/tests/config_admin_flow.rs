use padhub_agent::{admin::Panel, config::AppConfig, validate_admin_bind_addr};

#[test]
fn loads_default_config_and_exposes_admin_bind_address() {
    let config = AppConfig::default();
    assert_eq!(config.admin_bind_addr, "127.0.0.1:0");

    let panel = Panel::from_config(&config.panel);
    assert_eq!(panel.sections().len(), 4);
}

#[test]
fn rejects_remote_admin_bind_addresses() {
    let err = validate_admin_bind_addr("0.0.0.0:3000").unwrap_err();
    assert!(err.to_string().contains("loopback"));
}

#[test]
fn accepts_ipv6_loopback_admin_bind_address() {
    assert!(validate_admin_bind_addr("[::1]:3000").is_ok());
}

#[test]
fn rejects_malformed_port_admin_bind_address() {
    let err = validate_admin_bind_addr("127.0.0.1:abc").unwrap_err();
    assert!(err.to_string().contains("loopback"));
}
