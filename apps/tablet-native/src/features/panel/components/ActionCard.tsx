import { Button, StyleSheet, Text, View } from "react-native";
import type { PanelAction } from "../../../lib/api";

type ActionCardProps = {
  title: string;
  actions: PanelAction[];
  onTrigger: (actionId: string) => void;
};

export function ActionCard({ title, actions, onTrigger }: ActionCardProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{title}</Text>
      {actions.length === 0 ? (
        <Text style={styles.empty}>当前区块暂无可执行动作</Text>
      ) : (
        actions.map((action) => (
          <Button key={action.id} onPress={() => onTrigger(action.id)} title={action.label} />
        ))
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 10,
    padding: 18,
    borderRadius: 18,
    backgroundColor: "#f7f0e1",
    width: "48%",
    minWidth: 240
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: "#123524"
  },
  empty: {
    color: "#466553",
    fontSize: 16
  }
});
