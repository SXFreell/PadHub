import { SafeAreaView, StyleSheet, Text, View } from "react-native";

export default function App() {
  return (
    <SafeAreaView style={styles.shell}>
      <View style={styles.card}>
        <Text style={styles.eyebrow}>PadHub Android 控制台</Text>
        <Text style={styles.title}>局域网桌面控制中心</Text>
        <Text style={styles.subtitle}>平板端骨架已就绪，下一步接入发现与配对流程。</Text>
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
    gap: 12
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
  }
});
