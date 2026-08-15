import { useState } from "react";
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useAuth } from "../../lib/auth-context";
import { useMyMembership } from "../../lib/queries/family";
import { useChore, useCompleteChore } from "../../lib/queries/chores";
import { useAddFeedback, useCompletions } from "../../lib/queries/feedback";

export default function ChoreDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { session } = useAuth();
  const { data: membership } = useMyMembership(session?.user.id);
  const { data: chore } = useChore(id);
  const { data: completions, isLoading } = useCompletions(id);

  const completeChore = useCompleteChore(id);

  async function handleComplete() {
    if (!membership) return;
    await completeChore.mutateAsync({ completedBy: membership.id });
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{chore?.title}</Text>
      <Text style={styles.points}>{chore?.points} points</Text>

      <Pressable style={styles.button} onPress={handleComplete} disabled={completeChore.isPending}>
        {completeChore.isPending ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Mark as done</Text>
        )}
      </Pressable>

      {membership?.role === "owner" && (
        <Pressable
          style={[styles.button, styles.secondaryButton]}
          onPress={() => router.push(`/edit-chore/${id}`)}
        >
          <Text style={[styles.buttonText, styles.secondaryButtonText]}>Edit chore</Text>
        </Pressable>
      )}

      <Text style={styles.sectionTitle}>Activity</Text>
      {isLoading ? (
        <ActivityIndicator />
      ) : (
        <FlatList
          data={completions ?? []}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ gap: 12 }}
          ListEmptyComponent={<Text style={styles.empty}>Not completed yet.</Text>}
          renderItem={({ item }) => (
            <CompletionRow completion={item} memberId={membership?.id} choreId={id} />
          )}
        />
      )}
    </View>
  );
}

function CompletionRow({ completion, memberId, choreId }: { completion: any; memberId?: string; choreId?: string }) {
  const [comment, setComment] = useState("");
  const addFeedback = useAddFeedback(completion.id, choreId);

  async function handleSend() {
    if (!memberId || !comment.trim()) return;
    await addFeedback.mutateAsync({ givenBy: memberId, comment: comment.trim() });
    setComment("");
  }

  return (
    <View style={styles.completionCard}>
      <Text style={styles.completedBy}>
        {completion.family_members?.display_name} completed this
      </Text>
      <Text style={styles.completedAt}>{new Date(completion.completed_at).toLocaleString()}</Text>

      {(completion.chore_feedback ?? []).map((fb: any) => (
        <View key={fb.id} style={styles.feedbackRow}>
          <Text style={styles.feedbackAuthor}>{fb.family_members?.display_name}:</Text>
          <Text style={styles.feedbackComment}>{fb.comment}</Text>
        </View>
      ))}

      <View style={styles.feedbackInputRow}>
        <TextInput
          style={styles.feedbackInput}
          value={comment}
          onChangeText={setComment}
          placeholder="Leave feedback…"
        />
        <Pressable onPress={handleSend} disabled={addFeedback.isPending || !comment.trim()}>
          <Text style={styles.sendText}>Send</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: { fontSize: 24, fontWeight: "700" },
  points: { fontSize: 15, color: "#3d7cf4", fontWeight: "600", marginTop: 4 },
  button: { backgroundColor: "#3d7cf4", borderRadius: 10, padding: 14, alignItems: "center", marginTop: 16 },
  buttonText: { color: "#fff", fontWeight: "600", fontSize: 16 },
  secondaryButton: { backgroundColor: "#eef2ff", marginTop: 10 },
  secondaryButtonText: { color: "#3d7cf4" },
  sectionTitle: { fontSize: 16, fontWeight: "700", marginTop: 28, marginBottom: 8 },
  empty: { color: "#888" },
  completionCard: { backgroundColor: "#f7f7f9", borderRadius: 12, padding: 14, gap: 4 },
  completedBy: { fontWeight: "600" },
  completedAt: { fontSize: 12, color: "#888" },
  feedbackRow: { flexDirection: "row", gap: 4, marginTop: 4 },
  feedbackAuthor: { fontWeight: "600" },
  feedbackComment: { flexShrink: 1 },
  feedbackInputRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 8 },
  feedbackInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 8,
    backgroundColor: "#fff",
  },
  sendText: { color: "#3d7cf4", fontWeight: "600" },
});
