import { Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";

export default function Welcome() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome to ChoreMeUp</Text>

      <Pressable style={styles.button} onPress={() => router.push("/sign-in")}>
        <Text style={styles.buttonText}>Create a new family</Text>
      </Pressable>

      <Pressable style={[styles.button, styles.secondary]} onPress={() => router.push("/join-family")}>
        <Text style={[styles.buttonText, styles.secondaryText]}>Join with an invite code</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 24, gap: 12 },
  title: { fontSize: 28, fontWeight: "700", marginBottom: 32, textAlign: "center" },
  button: { backgroundColor: "#3d7cf4", borderRadius: 10, padding: 14, alignItems: "center" },
  secondary: { backgroundColor: "#eef2ff" },
  buttonText: { color: "#fff", fontWeight: "600", fontSize: 16 },
  secondaryText: { color: "#3d7cf4" },
});
