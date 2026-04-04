mod macos;
mod windows;

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct SupportedCapabilities {
    pub macos: Vec<String>,
    pub windows: Vec<String>,
}

pub fn supported_capabilities() -> SupportedCapabilities {
    SupportedCapabilities {
        macos: macos::capabilities(),
        windows: windows::capabilities(),
    }
}
