import { useCallback, useState } from "react";
import { pairDevice } from "../../lib/api";
import type { SessionEvent } from "../session/useAgentSession";

export type PairingStatus = "idle" | "pending" | "failed";

export function usePairing(onSuccess: (event: SessionEvent) => void) {
  const [status, setStatus] = useState<PairingStatus>("idle");
  const [error, setError] = useState<string | null>(null);

  const pairWithDevice = useCallback(
    async (deviceId: string) => {
      setStatus("pending");
      setError(null);
      try {
        const ticket = await pairDevice(deviceId);
        onSuccess({
          type: "pairing_succeeded",
          deviceId: ticket.deviceId,
          token: ticket.token
        });
        setStatus("idle");
        return ticket;
      } catch (err) {
        setStatus("failed");
        setError(err instanceof Error ? err.message : "未知错误");
        throw err;
      }
    },
    [onSuccess]
  );

  return {
    status,
    error,
    pairWithDevice
  };
}
