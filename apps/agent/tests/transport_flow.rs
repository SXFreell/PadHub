use padhub_agent::{discovery, transport::ws::Session};

#[test]
fn device_info_route_returns_protocol_metadata() {
    let response = discovery::device_info_response("PadHub Desktop", "1");
    assert_eq!(response.device_name, "PadHub Desktop");
    assert_eq!(response.protocol_version, "1");
}

#[test]
fn websocket_heartbeat_marks_session_alive() {
    let mut session = Session::new("tablet-1");
    session.mark_heartbeat();
    assert!(session.is_alive());
}
