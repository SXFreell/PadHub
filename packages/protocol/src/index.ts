/**
 * Minimal protocol placeholder so the package has real entry point.
 * This keeps metadata honest without assuming consumer behavior.
 */
export interface ProtocolMessage {
  type: string;
  payload?: unknown;
}

export const createProtocolMessage = (
  type: string,
  payload?: unknown,
): ProtocolMessage => ({
  type,
  payload,
});
