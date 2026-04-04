import { useCallback, useReducer } from "react";

export type SessionStatus = "idle" | "paired";

export type SessionState = {
  status: SessionStatus;
  deviceId: string | null;
  token: string | null;
};

export type PairingSucceededEvent = {
  type: "pairing_succeeded";
  deviceId: string;
  token: string;
};

export type ResetSessionEvent = {
  type: "reset";
};

export type SessionEvent = PairingSucceededEvent | ResetSessionEvent;

export function createInitialSessionState(): SessionState {
  return {
    status: "idle",
    deviceId: null,
    token: null
  };
}

export function reduceSessionEvent(
  state: SessionState,
  event: SessionEvent
): SessionState {
  switch (event.type) {
    case "pairing_succeeded":
      return {
        status: "paired",
        deviceId: event.deviceId,
        token: event.token
      };
    case "reset":
      return createInitialSessionState();
    default:
      return state;
  }
}

export function useAgentSession() {
  const [state, dispatch] = useReducer(
    reduceSessionEvent,
    undefined,
    () => createInitialSessionState()
  );

  const sendEvent = useCallback((event: SessionEvent) => dispatch(event), []);

  return {
    state,
    sendEvent
  };
}
