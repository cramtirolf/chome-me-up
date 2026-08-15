import { useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { router } from "expo-router";
import { useAuth } from "../lib/auth-context";
import { useMyMembership } from "../lib/queries/family";
import { useCreateChore } from "../lib/queries/chores";

export default function AddChore() {
  const { session } = useAuth();
  const { data: membership } = useMyMembership(session?.user.id);
  const [title, setTitle] = useState("");
  const [points, setPoints] = useState("10");

  const createChore = useCreateChore(membership?.family_id);

  async function handleSubmit() {
    if (!membership) return;
    await createChore.mutateAsync({
      title: title.trim(),
      points: parseInt(points, 10) || 10,
      createdBy: membership.id,
    });
    router.back();
  }

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Chore</Text>
      <TextInput style={styles.input} value={title} onChangeText={setTitle} placeholder="Take out the trash" />

      <Text style={styles.label}>Points</Text>
      <TextInput style={styles.input} value={points} onChangeText={setPoints} keyboardType="number-pad" />

      <Pressable style={styles.button} onPress={handleSubmit} disabled={createChore.isPending || !title}>
        {createChore.isPending ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Add chore</Text>}
      </Pressable>

      {createChore.error && <Text style={styles.error}>{(createChore.error as Error).message}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, gap: 8 },
  label: { fontSize: 14, color: "#555", marginTop: 8 },
  input: { borderWidth: 1, borderColor: "#ddd", borderRadius: 10, padding: 14, fontSize: 16 },
  button: { backgroundColor: "#3d7cf4", borderRadius: 10, padding: 14, alignItems: "center", marginTop: 16 },
  buttonText: { color: "#fff", fontWeight: "600", fontSize: 16 },
  error: { color: "#d33", textAlign: "center", marginTop: 8 },
});
