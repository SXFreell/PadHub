import { useCallback, useState } from "react";
import {
  confirmPairing,
  startPairing,
  type PairingChallenge,
  type PairingTicket
} from "../../lib/api";
import type { SessionEvent } from "../session/useSession";

export type PairingStatus = "idle" | "starting" | "confirming" | "failed";

export function usePairing(onSessionEvent: (event: SessionEvent) => void) {
  const [status, setStatus] = useState<PairingStatus>("idle");
  const [error, setError] = useState<string | null>(null);

  const beginPairing = useCallback(
    async (agentId: string, deviceName: string): Promise<PairingChallenge> => {
      setStatus("starting");
      setError(null);

      try {
        const challenge = await startPairing(agentId, deviceName);
        onSessionEvent({ type: "pairing_challenge_ready", challenge });
        setStatus("idle");
        return challenge;
      } catch (error) {
        const message = error instanceof Error ? error.message : "开始配对失败";
        setStatus("failed");
        setError(message);
        throw error;
      }
    },
    [onSessionEvent]
  );

  const confirmCurrentPairing = useCallback(
    async (sessionId: string, code: string): Promise<PairingTicket> => {
      setStatus("confirming");
      setError(null);

      try {
        const ticket = await confirmPairing(sessionId, code);
        onSessionEvent({ type: "pairing_succeeded", ticket });
        setStatus("idle");
        return ticket;
      } catch (error) {
        const message = error instanceof Error ? error.message : "确认配对失败";
        setStatus("failed");
        setError(message);
        throw error;
      }
    },
    [onSessionEvent]
  );

  return {
    status,
    error,
    beginPairing,
    confirmCurrentPairing
  };
}
