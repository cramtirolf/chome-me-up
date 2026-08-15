import { useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { router } from "expo-router";
import { useAuth } from "../lib/auth-context";
import { supabase } from "../lib/supabase";
import { useJoinFamily } from "../lib/queries/family";

export default function JoinFamily() {
  const { session } = useAuth();
  const [displayName, setDisplayName] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [signingIn, setSigningIn] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const joinFamily = useJoinFamily();

  async function handleJoin() {
    setError(null);

    if (!session) {
      setSigningIn(true);
      const { error: anonError } = await supabase.auth.signInAnonymously();
      setSigningIn(false);
      if (anonError) {
        setError(anonError.message);
        return;
      }
    }

    try {
      await joinFamily.mutateAsync({ code: inviteCode.trim(), displayName: displayName.trim() });
      router.replace("/home");
    } catch (e) {
      setError((e as Error).message);
    }
  }

  const busy = signingIn || joinFamily.isPending;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Join a family</Text>

      <Text style={styles.label}>Your name</Text>
      <TextInput style={styles.input} value={displayName} onChangeText={setDisplayName} placeholder="Alex" />

      <Text style={styles.label}>Invite code</Text>
      <TextInput
        style={styles.input}
        value={inviteCode}
        onChangeText={setInviteCode}
        autoCapitalize="characters"
        placeholder="ABC123"
      />

      <Pressable style={styles.button} onPress={handleJoin} disabled={busy || !displayName || !inviteCode}>
        {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Join family</Text>}
      </Pressable>

      {error && <Text style={styles.error}>{error}</Text>}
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
