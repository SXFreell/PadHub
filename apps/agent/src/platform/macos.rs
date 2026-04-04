pub fn capabilities() -> Vec<String> {
    vec![
        "set_volume".into(),
        "adjust_volume".into(),
        "toggle_mute".into(),
        "media_control".into(),
        "launch_app".into(),
        "run_shortcut".into(),
    ]
}
