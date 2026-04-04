import type { DeviceInfo } from "../../lib/api";

class DeviceStore {
  private readonly devices = new Map<string, DeviceInfo>();

  addDevice(device: DeviceInfo) {
    this.devices.set(device.id, device);
  }

  list() {
    return Array.from(this.devices.values());
  }

  get(deviceId: string) {
    return this.devices.get(deviceId) ?? null;
  }

  clear() {
    this.devices.clear();
  }

  reset() {
    this.clear();
  }
}

export const deviceStore = new DeviceStore();
