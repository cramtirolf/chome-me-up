import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useAuth } from "../../lib/auth-context";
import { useMyMembership } from "../../lib/queries/family";
import { useChore, useDeleteChore, useUpdateChore } from "../../lib/queries/chores";

export default function EditChore() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { session } = useAuth();
  const { data: membership } = useMyMembership(session?.user.id);
  const { data: chore } = useChore(id);

  const [title, setTitle] = useState("");
  const [points, setPoints] = useState("10");

  useEffect(() => {
    if (chore) {
      setTitle(chore.title);
      setPoints(String(chore.points));
    }
  }, [chore]);

  const updateChore = useUpdateChore(id, membership?.family_id);
  const deleteChore = useDeleteChore(id, membership?.family_id);

  async function handleSave() {
    await updateChore.mutateAsync({ title: title.trim(), points: parseInt(points, 10) || 0 });
    router.back();
  }

  function handleDelete() {
    Alert.alert("Delete chore", `Delete "${chore?.title}"? This can't be undone.`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await deleteChore.mutateAsync();
          router.dismissTo("/home");
        },
      },
    ]);
  }

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Chore</Text>
      <TextInput style={styles.input} value={title} onChangeText={setTitle} />

      <Text style={styles.label}>Points</Text>
      <TextInput style={styles.input} value={points} onChangeText={setPoints} keyboardType="number-pad" />

      <Pressable style={styles.button} onPress={handleSave} disabled={updateChore.isPending || !title}>
        {updateChore.isPending ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Save changes</Text>}
      </Pressable>

      <Pressable style={styles.deleteButton} onPress={handleDelete} disabled={deleteChore.isPending}>
        {deleteChore.isPending ? (
          <ActivityIndicator color="#d33" />
        ) : (
          <Text style={styles.deleteButtonText}>Delete chore</Text>
        )}
      </Pressable>

      {(updateChore.error || deleteChore.error) && (
        <Text style={styles.error}>{((updateChore.error || deleteChore.error) as Error).message}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, gap: 8 },
  label: { fontSize: 14, color: "#555", marginTop: 8 },
  input: { borderWidth: 1, borderColor: "#ddd", borderRadius: 10, padding: 14, fontSize: 16 },
  button: { backgroundColor: "#3d7cf4", borderRadius: 10, padding: 14, alignItems: "center", marginTop: 16 },
  buttonText: { color: "#fff", fontWeight: "600", fontSize: 16 },
  deleteButton: { borderRadius: 10, padding: 14, alignItems: "center", marginTop: 12 },
  deleteButtonText: { color: "#d33", fontWeight: "600", fontSize: 16 },
  error: { color: "#d33", textAlign: "center", marginTop: 8 },
});
