import { describe, expect, it } from "vitest";
import {
  createInitialSessionState,
  reduceSessionEvent
} from "../features/session/useAgentSession";

describe("session flow", () => {
  it("records device info after pairing success", () => {
    const finalState = reduceSessionEvent(createInitialSessionState(), {
      type: "pairing_succeeded",
      deviceId: "desktop-1",
      token: "devtok_desktop-1"
    });

    expect(finalState.status).toBe("paired");
    expect(finalState.deviceId).toBe("desktop-1");
  });
});
