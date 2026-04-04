use padhub_agent::{auth::AuthService, pairing::PairingService};

struct TestAppState {
    pairing: PairingService,
    auth: AuthService,
}

impl Default for TestAppState {
    fn default() -> Self {
        let pairing = PairingService::new();
        let auth = AuthService::new(pairing.devices());
        Self { pairing, auth }
    }
}

#[tokio::test]
async fn pairing_flow_generates_device_token() {
    let state = TestAppState::default();
    let session = state.pairing.start_pairing("Tablet").await;
    let bound_device = state
        .pairing
        .confirm_pairing(&session.session_id, &session.code)
        .await
        .expect("pairing confirmation should succeed");

    assert!(!bound_device.device_token.is_empty());
    assert!(state
        .auth
        .authorize(&bound_device.device_token)
        .await
        .is_some());
}

#[tokio::test]
async fn pairing_allows_retry_after_invalid_code() {
    let state = TestAppState::default();
    let session = state.pairing.start_pairing("Tablet").await;

    assert!(
        state
            .pairing
            .confirm_pairing(&session.session_id, "bad-code")
            .await
            .is_none(),
        "invalid code should not confirm the session"
    );

    let bound_device = state
        .pairing
        .confirm_pairing(&session.session_id, &session.code)
        .await
        .expect("session should still exist after invalid code");

    assert!(!bound_device.device_token.is_empty());
}
