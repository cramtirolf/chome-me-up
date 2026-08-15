import { ActivityIndicator, Alert, FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { useAuth } from "../lib/auth-context";
import { useMyMembership } from "../lib/queries/family";
import { useMemberScores } from "../lib/queries/scores";
import { useCompleteChallenge } from "../lib/queries/challenges";

export default function Scores() {
  const { session } = useAuth();
  const { data: membership } = useMyMembership(session?.user.id);
  const { data: scores, isLoading } = useMemberScores(membership?.family_id);
  const completeChallenge = useCompleteChallenge(membership?.family_id);

  function handleCompleteChallenge() {
    Alert.alert(
      "Complete challenge?",
      "This will crown the current winner and reset everyone's points to start a new challenge.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Complete challenge",
          style: "destructive",
          onPress: async () => {
            const challenge = await completeChallenge.mutateAsync();
            router.push(`/challenge-results/${challenge.id}`);
          },
        },
      ]
    );
  }

  if (isLoading) return <ActivityIndicator style={{ marginTop: 40 }} />;

  return (
    <View style={styles.container}>
      <FlatList
        data={scores ?? []}
        keyExtractor={(item) => item.family_member_id!}
        contentContainerStyle={{ gap: 10, padding: 20 }}
        renderItem={({ item, index }) => (
          <View style={styles.row}>
            <Text style={styles.rank}>#{index + 1}</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{item.display_name}</Text>
              <Text style={styles.sub}>{item.chores_completed} chores completed</Text>
            </View>
            <Text style={styles.points}>{item.total_points} pts</Text>
          </View>
        )}
      />

      {membership?.role === "owner" && (
        <View style={styles.footer}>
          <Pressable
            style={styles.completeButton}
            onPress={handleCompleteChallenge}
            disabled={completeChallenge.isPending}
          >
            {completeChallenge.isPending ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.completeButtonText}>🏆 Complete Challenge</Text>
            )}
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f7f7f9",
    borderRadius: 12,
    padding: 14,
    gap: 12,
  },
  rank: { fontSize: 18, fontWeight: "700", width: 32, color: "#3d7cf4" },
  name: { fontSize: 16, fontWeight: "600" },
  sub: { fontSize: 12, color: "#888" },
  points: { fontSize: 16, fontWeight: "700" },
  footer: { padding: 20, paddingTop: 0 },
  completeButton: {
    backgroundColor: "#d4a017",
    borderRadius: 10,
    padding: 14,
    alignItems: "center",
  },
  completeButtonText: { color: "#fff", fontWeight: "700", fontSize: 16 },
});
