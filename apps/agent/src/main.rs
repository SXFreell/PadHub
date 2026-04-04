use padhub_agent::App;

#[tokio::main(flavor = "current_thread")]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let app = App::from_default();
    let listener = tokio::net::TcpListener::bind(&app.config.admin_bind_addr).await?;
    axum::serve(listener, app.router()).await?;
    Ok(())
}
