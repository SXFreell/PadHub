use padhub_agent::{discovery, transport::ws, App};

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let _app = App::from_default();
    let _ = discovery::device_info_response("PadHub Desktop", "1");
    let mut session = ws::Session::new("bootstrap-1");
    session.mark_heartbeat();
    let _ = session.is_alive();
    Ok(())
}
