use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DeviceInfoResponse {
    pub device_name: String,
    pub protocol_version: String,
}

pub fn device_info_response(
    device_name: impl Into<String>,
    protocol_version: impl Into<String>,
) -> DeviceInfoResponse {
    DeviceInfoResponse {
        device_name: device_name.into(),
        protocol_version: protocol_version.into(),
    }
}
