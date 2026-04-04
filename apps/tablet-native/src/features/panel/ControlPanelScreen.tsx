import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import {
  executeAction,
  fetchControlPanel,
  type PanelSectionModel
} from "../../lib/api";
import { AppsCard } from "./components/AppsCard";
import { MediaCard } from "./components/MediaCard";
import { ShortcutsCard } from "./components/ShortcutsCard";
import { VolumeCard } from "./components/VolumeCard";

export function ControlPanelScreen() {
  const [sections, setSections] = useState<PanelSectionModel[]>([]);
  const [lastExecuted, setLastExecuted] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    void fetchControlPanel()
      .then((panel) => {
        if (active) {
          setSections(panel);
        }
      })
      .catch(() => {
        if (active) {
          setError("控制面板加载失败");
        }
      });

    return () => {
      active = false;
    };
  }, []);

  async function handleTrigger(actionId: string) {
    try {
      const result = await executeAction(actionId);
      setLastExecuted(result.actionId);
      setError("");
    } catch {
      setLastExecuted("");
      setError("动作执行失败");
    }
  }

  const volumeActions = sections.find((item) => item.id === "volume")?.actions ?? [];
  const mediaActions = sections.find((item) => item.id === "media")?.actions ?? [];
  const appsActions = sections.find((item) => item.id === "apps")?.actions ?? [];
  const shortcutsActions = sections.find((item) => item.id === "shortcuts")?.actions ?? [];

  return (
    <View style={styles.shell}>
      <Text style={styles.heading}>桌面控制面板</Text>
      <View style={styles.grid}>
        <VolumeCard actions={volumeActions} onTrigger={(actionId) => void handleTrigger(actionId)} />
        <MediaCard actions={mediaActions} onTrigger={(actionId) => void handleTrigger(actionId)} />
        <AppsCard actions={appsActions} onTrigger={(actionId) => void handleTrigger(actionId)} />
        <ShortcutsCard actions={shortcutsActions} onTrigger={(actionId) => void handleTrigger(actionId)} />
      </View>
      {lastExecuted ? <Text style={styles.meta}>最近执行：{lastExecuted}</Text> : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    gap: 14
  },
  heading: {
    color: "#fff7e8",
    fontSize: 24,
    fontWeight: "700"
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    justifyContent: "space-between"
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
