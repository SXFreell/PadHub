export type DeviceInfo = {
  id: string;
  name: string;
  type: "desktop" | "tablet" | "service";
};

const mockDevices: DeviceInfo[] = [
  { id: "desktop-1", name: "PadHub 指挥台", type: "desktop" },
  { id: "tablet-1", name: "PadHub 平板", type: "tablet" }
];

export type PairingTicket = {
  deviceId: string;
  token: string;
};

export async function discoverDevices(): Promise<DeviceInfo[]> {
  await Promise.resolve();
  return mockDevices;
}

export async function pairDevice(deviceId: string): Promise<PairingTicket> {
  await Promise.resolve();
  return { deviceId, token: `devtok_${deviceId}` };
}
