import { describe, expect, it } from 'vitest';
import { createExecutionRequest } from '../index';

describe('action contract', () => {
  it('drops actionId into ExecuteActionRequest', () => {
    expect(createExecutionRequest('demo-action')).toEqual({ actionId: 'demo-action' });
  });
});
