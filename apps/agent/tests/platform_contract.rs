#[test]
fn platform_contract_supported_platforms_expose_the_same_capabilities() {
    let caps = padhub_agent::platform::supported_capabilities();
    let expected = vec![
        "set_volume".to_string(),
        "adjust_volume".to_string(),
        "toggle_mute".to_string(),
        "media_control".to_string(),
        "launch_app".to_string(),
        "run_shortcut".to_string(),
    ];

    assert_eq!(caps.macos, expected);
    assert_eq!(caps.windows, expected);
}
