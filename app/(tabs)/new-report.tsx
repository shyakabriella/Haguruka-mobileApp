import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

export default function NewReportTab() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Start a new report</Text>
      <Pressable onPress={() => router.push("/language")} style={styles.btn}>
        <Text style={styles.btnText}>Go to Report Flow</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center" },
  title: { fontSize: 22, fontWeight: "700", marginBottom: 14 },
  btn: { paddingHorizontal: 18, paddingVertical: 12, borderRadius: 12, backgroundColor: "#6B46D9" },
  btnText: { color: "#fff", fontWeight: "700" },
});