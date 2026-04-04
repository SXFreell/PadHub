use padhub_agent::{
    transport::{http, ws},
    App,
};

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let _app = App::from_default();
    let _ = http::device_info_route();
    let mut session = ws::Session::new("bootstrap-1");
    session.mark_heartbeat();
    let _ = session.is_alive();
    Ok(())
}
