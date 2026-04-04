import { useCallback } from "react";
import { useAgentSession } from "../features/session/useAgentSession";
import { useDiscovery } from "../features/discovery/useDiscovery";
import { usePairing } from "../features/pairing/usePairing";

export default function App() {
  const { state, sendEvent } = useAgentSession();
  const discovery = useDiscovery();
  const pairing = usePairing(sendEvent);
  const { status: pairingStatus, error: pairingError, pairWithDevice } = pairing;

  const handlePair = useCallback(
    async (deviceId: string) => {
      try {
        await pairWithDevice(deviceId);
      } catch {
        // 错误会由状态记录，不需要额外处理
      }
    },
    [pairWithDevice]
  );

  return (
    <div className="tablet-shell">
      <header>
        <h1>PadHub 平板控制台</h1>
        <p>当前会话状态：{state.status}</p>
        {state.deviceId && <p>已配对设备：{state.deviceId}</p>}
      </header>

      <section className="discovery-panel">
        <h2>发现设备</h2>
        <button onClick={discovery.discover} disabled={discovery.loading}>
          {discovery.loading ? "发现中…" : "重新发现设备"}
        </button>
      </section>

      <section className="devices-panel">
        <h2>可配对设备</h2>
        {discovery.devices.length === 0 ? (
          <p>尚未发现设备，试试点击「重新发现设备」吧。</p>
        ) : (
          <ul>
            {discovery.devices.map((device) => (
              <li key={device.id}>
                <div>
                  <strong>{device.name}</strong>
                  <span>({device.type})</span>
                </div>
                <button
                  onClick={() => handlePair(device.id)}
                  disabled={pairingStatus === "pending"}
                >
                  {pairingStatus === "pending" ? "配对中…" : "配对"}
                </button>
              </li>
            ))}
          </ul>
        )}
        {pairingError && <p role="alert">配对失败：{pairingError}</p>}
      </section>

      <section className="session-token">
        {state.token && (
          <>
            <h3>会话凭证</h3>
            <p>{state.token}</p>
          </>
        )}
      </section>
    </div>
  );
}
