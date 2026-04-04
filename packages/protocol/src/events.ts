import type { AgentAction } from './actions';
import type { DiscoveredAgent } from './discovery';

export type AgentStatus = 'online' | 'offline';

export interface AgentStatusPayload {
  agent: DiscoveredAgent;
  status: AgentStatus;
  last_seen: number;
}

export interface ActionResultPayload {
  action: AgentAction;
  success: boolean;
  detail?: string;
}

export type ProtocolEvent =
  | { type: 'agent/discovered'; payload: DiscoveredAgent }
  | { type: 'agent/status'; payload: AgentStatusPayload }
  | { type: 'action/result'; payload: ActionResultPayload };
