export interface PairingRequest {
  device_name: string;
  pairing_code: string;
}

export interface PairingChallenge {
  code: string;
  expires_at: string;
}

export interface PairingResponse {
  device_id: string;
  device_token: string;
}

export interface DeviceToken {
  token: string;
  issued_at: string;
  expires_at?: string;
}
