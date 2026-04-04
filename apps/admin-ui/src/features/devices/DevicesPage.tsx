import { useEffect, useState } from "react";
import { fetchPairedDevices, removeDeviceBinding, type PairedDevice } from "../../lib/adminApi";

export function DevicesPage() {
  const [devices, setDevices] = useState<PairedDevice[]>([]);
  const [error, setError] = useState("");
  const [deletingIds, setDeletingIds] = useState<string[]>([]);

  useEffect(() => {
    let active = true;

    async function loadDevices() {
      try {
        const data = await fetchPairedDevices();
        if (active) {
          setDevices(data.devices);
        }
      } catch {
        if (active) {
          setError("设备列表加载失败，请稍后重试。");
        }
      }
    }

    void loadDevices();
    return () => {
      active = false;
    };
  }, []);

  async function handleRemove(deviceId: string) {
    if (deletingIds.includes(deviceId)) {
      return;
    }

    setDeletingIds((previous) => [...previous, deviceId]);
    setError("");
    try {
      await removeDeviceBinding(deviceId);
      setDevices((previous) => previous.filter((device) => device.id !== deviceId));
    } catch {
      setError("删除绑定失败，请稍后重试。");
    } finally {
      setDeletingIds((previous) => previous.filter((id) => id !== deviceId));
    }
  }

  return (
    <section>
      <h2>设备管理</h2>
      <p>已配对设备列表与删除绑定入口。</p>
      {error ? <p>{error}</p> : null}
      <ul>
        {devices.length === 0 ? <li>暂无已配对设备</li> : null}
        {devices.map((device) => (
          <li key={device.id}>
            <p>{device.name}</p>
            <p>
              {device.platform} · 最近在线 {device.lastSeen}
            </p>
            <button
              type="button"
              onClick={() => {
                void handleRemove(device.id);
              }}
              disabled={deletingIds.includes(device.id)}
            >
              删除绑定
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
