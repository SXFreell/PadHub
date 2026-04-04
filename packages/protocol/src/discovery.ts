import { protocolVersion } from './actions';

export type AgentPlatform = 'macos' | 'windows';
export type ProtocolVersion = typeof protocolVersion;

export interface DiscoveredAgent {
  device_id: string;
  device_name: string;
  platform: AgentPlatform;
  service_port: number;
  protocol_version: ProtocolVersion;
  supports_pairing: boolean;
}

export interface DiscoveryBroadcast {
  agent: DiscoveredAgent;
  timestamp: number;
  ttl: number;
}
