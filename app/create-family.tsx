import { useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { router } from "expo-router";
import { useCreateFamily } from "../lib/queries/family";

export default function CreateFamily() {
  const [familyName, setFamilyName] = useState("");
  const [displayName, setDisplayName] = useState("");
  const createFamily = useCreateFamily();

  async function handleCreate() {
    await createFamily.mutateAsync({ familyName: familyName.trim(), displayName: displayName.trim() });
    router.replace("/home");
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Create your family</Text>

      <Text style={styles.label}>Your name</Text>
      <TextInput style={styles.input} value={displayName} onChangeText={setDisplayName} placeholder="Alex" />

      <Text style={styles.label}>Family name</Text>
      <TextInput style={styles.input} value={familyName} onChangeText={setFamilyName} placeholder="The Smiths" />

      <Pressable
        style={styles.button}
        onPress={handleCreate}
        disabled={createFamily.isPending || !displayName || !familyName}
      >
        {createFamily.isPending ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Create family</Text>}
      </Pressable>

      {createFamily.error && <Text style={styles.error}>{(createFamily.error as Error).message}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 24, gap: 12 },
  title: { fontSize: 24, fontWeight: "700", marginBottom: 24, textAlign: "center" },
  label: { fontSize: 14, color: "#555", marginBottom: 4 },
  input: { borderWidth: 1, borderColor: "#ddd", borderRadius: 10, padding: 14, fontSize: 16, marginBottom: 8 },
  button: { backgroundColor: "#3d7cf4", borderRadius: 10, padding: 14, alignItems: "center", marginTop: 8 },
  buttonText: { color: "#fff", fontWeight: "600", fontSize: 16 },
  error: { color: "#d33", textAlign: "center", marginTop: 8 },
});
