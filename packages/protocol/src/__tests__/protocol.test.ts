import { describe, expect, it } from 'vitest';
import { actionKinds, mediaControlActions, protocolVersion } from '../index';

describe('protocol contract', () => {
  it('exports the supported action kinds', () => {
    expect(actionKinds).toEqual([
      'set_volume',
      'adjust_volume',
      'toggle_mute',
      'media_control',
      'launch_app',
      'run_shortcut',
    ]);
  });

  it('pins the protocol version', () => {
    expect(protocolVersion).toBe('1');
  });

  it('exports supported media actions', () => {
    expect(mediaControlActions).toContain('play_pause');
    expect(mediaControlActions).toContain('next');
  });
});
