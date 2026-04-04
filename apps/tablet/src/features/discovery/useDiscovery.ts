import { useCallback, useState } from "react";
import { discoverDevices, type DeviceInfo } from "../../lib/api";
import { deviceStore } from "../devices/DeviceStore";

type DiscoveryState = {
  loading: boolean;
  devices: DeviceInfo[];
};

export function useDiscovery() {
  const [state, setState] = useState<DiscoveryState>(() => ({
    loading: false,
    devices: deviceStore.list()
  }));

  const discover = useCallback(async () => {
    setState((prev) => ({ ...prev, loading: true }));
    try {
      const remote = await discoverDevices();
      deviceStore.reset();
      remote.forEach((device) => deviceStore.addDevice(device));
      setState({
        loading: false,
        devices: deviceStore.list()
      });
      return remote;
    } finally {
      setState((prev) => ({ ...prev, loading: false }));
    }
  }, []);

  return {
    devices: state.devices,
    loading: state.loading,
    discover
  };
}
