#[test]
fn windows_runtime_contract_exposes_initial_supported_actions() {
    let actions = padhub_agent::platform::windows_runtime::describe_supported_actions();

    let expected = vec![
        "volume.set".to_string(),
        "volume.adjust".to_string(),
        "volume.toggle_mute".to_string(),
        "media.play_pause".to_string(),
        "media.previous".to_string(),
        "media.next".to_string(),
        "app.launch".to_string(),
        "shortcut.run".to_string(),
    ];

    assert_eq!(actions, expected);
}
