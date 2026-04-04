export const protocolVersion = '1';

export const mediaControlActions = ['play_pause', 'next', 'previous', 'stop'] as const;
export type MediaControlAction = (typeof mediaControlActions)[number];

export const actionKinds = [
  'set_volume',
  'adjust_volume',
  'toggle_mute',
  'media_control',
  'launch_app',
  'run_shortcut',
] as const;
export type ActionKind = (typeof actionKinds)[number];

export type AgentAction =
  | { kind: 'set_volume'; value: number }
  | { kind: 'adjust_volume'; delta: number }
  | { kind: 'toggle_mute' }
  | { kind: 'media_control'; action: MediaControlAction }
  | { kind: 'launch_app'; app_id: string }
  | { kind: 'run_shortcut'; shortcut_id: string };

export type PanelSection = 'volume' | 'media' | 'apps' | 'shortcuts';
export type DeviceActionKind = 'volume' | 'media' | 'app' | 'shortcut';

export type DeviceAction = {
  id: string;
  label: string;
  kind: DeviceActionKind;
  section: PanelSection;
  enabled: boolean;
  sortOrder: number;
};

export type ExecuteActionRequest = {
  actionId: string;
};

export const createExecutionRequest = (actionId: string): ExecuteActionRequest => ({
  actionId,
});
