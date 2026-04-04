import { useState } from "react";
import { Button, SafeAreaView, StyleSheet, Text, TextInput, View } from "react-native";
import { useDiscovery } from "./features/discovery/useDiscovery";
import { ControlPanelScreen } from "./features/panel/ControlPanelScreen";
import { usePairing } from "./features/pairing/usePairing";
import { useSession } from "./features/session/useSession";

export default function App() {
  const discovery = useDiscovery();
  const { state, sendEvent } = useSession();
  const pairing = usePairing(sendEvent);
  const [deviceName, setDeviceName] = useState("PadHub Android 平板");
  const [confirmationCode, setConfirmationCode] = useState("");

  async function handleStartPairing(agentId: string) {
    try {
      await pairing.beginPairing(agentId, deviceName);
    } catch {
      // 错误状态由 pairing hook 负责暴露
    }
  }

  async function handleConfirmPairing() {
    if (!state.challenge) {
      return;
    }

    try {
      await pairing.confirmCurrentPairing(state.challenge.sessionId, confirmationCode.trim());
      setConfirmationCode("");
    } catch {
      // 错误状态由 pairing hook 负责暴露
    }
  }

  return (
    <SafeAreaView style={styles.shell}>
      <View style={styles.card}>
        <Text style={styles.eyebrow}>PadHub Android 控制台</Text>
        <Text style={styles.title}>局域网桌面控制中心</Text>
        <Text style={styles.subtitle}>当前状态：{state.status}</Text>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>本机名称</Text>
          <TextInput
            accessibilityLabel="平板名称"
            onChangeText={setDeviceName}
            style={styles.input}
            value={deviceName}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>发现设备</Text>
          {discovery.loading ? <Text style={styles.meta}>正在扫描局域网中的 Agent…</Text> : null}
          {discovery.error ? <Text style={styles.error}>{discovery.error}</Text> : null}
          {discovery.agents.map((agent) => (
            <View key={agent.id} style={styles.agentRow}>
              <View style={styles.agentMeta}>
                <Text style={styles.agentName}>{agent.name}</Text>
                <Text style={styles.meta}>
                  {agent.platform} · 协议 {agent.protocolVersion} · 端口 {agent.servicePort}
                </Text>
              </View>
              <Button
                disabled={pairing.status === "starting"}
                onPress={() => {
                  void handleStartPairing(agent.id);
                }}
                title="开始配对"
              />
            </View>
          ))}
          <Button
            disabled={discovery.loading}
            onPress={() => {
              void discovery.refresh();
            }}
            title="重新发现"
          />
        </View>

        {state.challenge ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>配对挑战</Text>
            <Text style={styles.meta}>配对码：{state.challenge.code}</Text>
            <Text style={styles.meta}>会话：{state.challenge.sessionId}</Text>
            <TextInput
              accessibilityLabel="配对码输入"
              onChangeText={setConfirmationCode}
              placeholder="输入配对码后确认"
              style={styles.input}
              value={confirmationCode}
            />
            <Button
              disabled={pairing.status === "confirming" || confirmationCode.trim().length === 0}
              onPress={() => {
                void handleConfirmPairing();
              }}
              title="确认配对"
            />
          </View>
        ) : null}

        {state.deviceToken ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>已建立会话</Text>
            <Text style={styles.meta}>设备令牌：{state.deviceToken}</Text>
            <Text style={styles.meta}>已配对 Agent：{state.pairedAgentId}</Text>
            <ControlPanelScreen />
          </View>
        ) : null}

        {pairing.error ? <Text style={styles.error}>{pairing.error}</Text> : null}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  shell: {
    flex: 1,
    backgroundColor: "#f4efe6",
    alignItems: "center",
    justifyContent: "center",
    padding: 24
  },
  card: {
    width: "100%",
    maxWidth: 720,
    borderRadius: 28,
    backgroundColor: "#123524",
    padding: 28,
    gap: 16
  },
  eyebrow: {
    color: "#b7d6c0",
    fontSize: 18,
    fontWeight: "600"
  },
  title: {
    color: "#fff7e8",
    fontSize: 36,
    fontWeight: "700"
  },
  subtitle: {
    color: "#d7e6dc",
    fontSize: 20,
    lineHeight: 28
  },
  section: {
    gap: 10,
    padding: 16,
    borderRadius: 18,
    backgroundColor: "#1a4a33"
  },
  sectionTitle: {
    color: "#fff7e8",
    fontSize: 20,
    fontWeight: "700"
  },
  input: {
    borderRadius: 14,
    backgroundColor: "#fff7e8",
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 18,
    color: "#123524"
  },
  agentRow: {
    gap: 12,
    paddingVertical: 8
  },
  agentMeta: {
    gap: 4
  },
  agentName: {
    color: "#fff7e8",
    fontSize: 22,
    fontWeight: "700"
  },
  meta: {
    color: "#d7e6dc",
    fontSize: 17
  },
  error: {
    color: "#ffd7cc",
    fontSize: 17,
    fontWeight: "600"
  }
});
