import { Pressable, StyleSheet, Text } from "react-native";
import { router } from "expo-router";

export function InfoButton() {
  return (
    <Pressable onPress={() => router.push("/info")} hitSlop={12} style={styles.button}>
      <Text style={styles.icon}>ⓘ</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { paddingHorizontal: 4 },
  icon: { fontSize: 20, color: "#3d7cf4" },
});
