use padhub_agent::App;

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let _app = App::from_default();
    Ok(())
}
