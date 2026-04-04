use padhub_agent::transport::{http, ws::Session};

#[test]
fn device_info_route_returns_protocol_metadata() {
    let response = http::device_info_route();
    assert_eq!(response.device_name, "PadHub Desktop");
    assert_eq!(response.protocol_version, "1");
}

#[test]
fn websocket_heartbeat_marks_session_alive() {
    let mut session = Session::new("tablet-1");
    session.mark_heartbeat();
    assert!(session.is_alive());
}
