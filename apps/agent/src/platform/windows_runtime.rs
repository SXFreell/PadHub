pub fn describe_supported_actions() -> Vec<String> {
    vec![
        "volume.set".to_string(),
        "volume.adjust".to_string(),
        "volume.toggle_mute".to_string(),
        "media.play_pause".to_string(),
        "media.previous".to_string(),
        "media.next".to_string(),
        "app.launch".to_string(),
        "shortcut.run".to_string(),
    ]
}
