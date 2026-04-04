import { beforeEach, describe, expect, it } from "vitest";
import { deviceStore } from "../features/devices/DeviceStore";
import type { DeviceInfo } from "../lib/api";
import { pairDevice } from "../lib/api";
import {
  createInitialSessionState,
  reduceSessionEvent
} from "../features/session/useAgentSession";

describe("session flow", () => {
  beforeEach(() => {
    deviceStore.reset();
  });

  it("records device info after pairing success", () => {
    const finalState = reduceSessionEvent(createInitialSessionState(), {
      type: "pairing_succeeded",
      deviceId: "desktop-1",
      token: "devtok_desktop-1"
    });

    expect(finalState.status).toBe("paired");
    expect(finalState.deviceId).toBe("desktop-1");
  });

  it("rejects pairing for unknown devices", async () => {
    await expect(pairDevice("ghost")).rejects.toThrow("未发现设备");
  });

  it("can reset the device store to avoid leftover entries", () => {
    const sampleDevice: DeviceInfo = {
      id: "service-1",
      name: "PadHub 后台服务",
      type: "service"
    };
    deviceStore.addDevice(sampleDevice);

    expect(deviceStore.list()).toHaveLength(1);

    deviceStore.reset();

    expect(deviceStore.list()).toHaveLength(0);
  });
});
