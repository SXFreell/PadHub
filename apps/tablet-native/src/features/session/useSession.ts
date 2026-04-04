import { Platform } from "react-native";
import { useCallback, useEffect, useReducer, useState } from "react";
import type { PairingChallenge, PairingTicket } from "../../lib/api";

const SESSION_STORAGE_KEY = "padhub.tablet.session";

export type SessionStatus = "idle" | "challenge_ready" | "paired";

export type SessionState = {
  status: SessionStatus;
  challenge: PairingChallenge | null;
  deviceToken: string | null;
  pairedAgentId: string | null;
};

export type SessionEvent =
  | {
      type: "pairing_challenge_ready";
      challenge: PairingChallenge;
    }
  | {
      type: "pairing_succeeded";
      ticket: PairingTicket;
    }
  | {
      type: "reset";
    }
  | {
      type: "hydrate";
      state: SessionState;
    };

export function createInitialSessionState(): SessionState {
  return {
    status: "idle",
    challenge: null,
    deviceToken: null,
    pairedAgentId: null
  };
}

function parsePersistedSession(raw: string | null): SessionState {
  if (!raw) {
    return createInitialSessionState();
  }

  try {
    const parsed = JSON.parse(raw) as Partial<SessionState>;
    if (
      parsed.status === "paired" &&
      typeof parsed.deviceToken === "string" &&
      typeof parsed.pairedAgentId === "string"
    ) {
      return {
        status: "paired",
        challenge: null,
        deviceToken: parsed.deviceToken,
        pairedAgentId: parsed.pairedAgentId
      };
    }
  } catch {
    return createInitialSessionState();
  }

  return createInitialSessionState();
}

async function loadPersistedSession(): Promise<SessionState> {
  if (Platform.OS === "web" && typeof localStorage !== "undefined") {
    return parsePersistedSession(localStorage.getItem(SESSION_STORAGE_KEY));
  }

  try {
    const storage = (await import("@react-native-async-storage/async-storage")).default;
    return parsePersistedSession(await storage.getItem(SESSION_STORAGE_KEY));
  } catch {
    return createInitialSessionState();
  }
}

async function persistSession(state: SessionState) {
  const serialized =
    state.status === "paired" && state.deviceToken && state.pairedAgentId
      ? JSON.stringify({
          status: state.status,
          deviceToken: state.deviceToken,
          pairedAgentId: state.pairedAgentId
        })
      : null;

  if (Platform.OS === "web" && typeof localStorage !== "undefined") {
    if (serialized) {
      localStorage.setItem(SESSION_STORAGE_KEY, serialized);
    } else {
      localStorage.removeItem(SESSION_STORAGE_KEY);
    }
    return;
  }

  try {
    const storage = (await import("@react-native-async-storage/async-storage")).default;
    if (serialized) {
      await storage.setItem(SESSION_STORAGE_KEY, serialized);
    } else {
      await storage.removeItem(SESSION_STORAGE_KEY);
    }
  } catch {
    // 原生存储不可用时保持静默降级，避免阻断主流程
  }
}

export function reduceSessionEvent(state: SessionState, event: SessionEvent): SessionState {
  switch (event.type) {
    case "pairing_challenge_ready":
      return {
        status: "challenge_ready",
        challenge: event.challenge,
        deviceToken: null,
        pairedAgentId: null
      };
    case "pairing_succeeded":
      return {
        status: "paired",
        challenge: null,
        deviceToken: event.ticket.deviceToken,
        pairedAgentId: event.ticket.agentId
      };
    case "reset":
      return createInitialSessionState();
    case "hydrate":
      return event.state;
    default:
      return state;
  }
}

export function useSession() {
  const [state, dispatch] = useReducer(reduceSessionEvent, undefined, createInitialSessionState);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let active = true;

    void loadPersistedSession().then((persistedState) => {
      if (!active) {
        return;
      }

      dispatch({ type: "hydrate", state: persistedState });
      setHydrated(true);
    });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) {
      return;
    }

    void persistSession(state);
  }, [hydrated, state]);

  const sendEvent = useCallback((event: SessionEvent) => {
    dispatch(event);
  }, []);

  return {
    state,
    sendEvent
  };
}
