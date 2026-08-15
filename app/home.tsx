import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { useAuth } from "../lib/auth-context";
import { useMyMembership } from "../lib/queries/family";
import { useChores, useTodayCompletionCounts } from "../lib/queries/chores";

export default function Home() {
  const { session } = useAuth();
  const { data: membership } = useMyMembership(session?.user.id);
  const familyId = membership?.family_id;
  const { data: chores, isLoading } = useChores(familyId);
  const { data: todayCounts } = useTodayCompletionCounts(familyId);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.familyName}>{(membership as any)?.families?.name ?? "Your family"}</Text>
        <Text style={styles.inviteCode}>Invite code: {(membership as any)?.families?.invite_code}</Text>
      </View>

      <View style={styles.actionsRow}>
        <Pressable style={styles.actionButton} onPress={() => router.push("/add-chore")}>
          <Text style={styles.actionButtonText}>+ Add chore</Text>
        </Pressable>
        <Pressable style={[styles.actionButton, styles.secondary]} onPress={() => router.push("/scores")}>
          <Text style={[styles.actionButtonText, styles.secondaryText]}>Leaderboard</Text>
        </Pressable>
      </View>

      {isLoading ? (
        <ActivityIndicator style={{ marginTop: 24 }} />
      ) : (
        <FlatList
          data={chores ?? []}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingVertical: 12, gap: 10 }}
          ListEmptyComponent={<Text style={styles.empty}>No chores yet — add the first one.</Text>}
          renderItem={({ item }) => {
            const completedToday = todayCounts?.[item.id] ?? 0;
            return (
              <Pressable style={styles.choreCard} onPress={() => router.push(`/chore/${item.id}`)}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.choreTitle}>{item.title}</Text>
                  {completedToday > 0 && (
                    <Text style={styles.completedToday}>
                      ✓ Done {completedToday}x today — can be done again
                    </Text>
                  )}
                </View>
                <Text style={styles.chorePoints}>{item.points} pts</Text>
              </Pressable>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  header: { marginBottom: 16 },
  familyName: { fontSize: 22, fontWeight: "700" },
  inviteCode: { fontSize: 13, color: "#888", marginTop: 2 },
  actionsRow: { flexDirection: "row", gap: 10 },
  actionButton: {
    flex: 1,
    backgroundColor: "#3d7cf4",
    borderRadius: 10,
    padding: 12,
    alignItems: "center",
  },
  secondary: { backgroundColor: "#eef2ff" },
  actionButtonText: { color: "#fff", fontWeight: "600" },
  secondaryText: { color: "#3d7cf4" },
  choreCard: {
    backgroundColor: "#f7f7f9",
    borderRadius: 12,
    padding: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  choreTitle: { fontSize: 16, fontWeight: "600" },
  completedToday: { fontSize: 12, color: "#2a9d5c", marginTop: 2 },
  chorePoints: { fontSize: 14, color: "#3d7cf4", fontWeight: "600" },
  empty: { textAlign: "center", color: "#888", marginTop: 40 },
});
