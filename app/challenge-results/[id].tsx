import { useEffect, useRef } from "react";
import {
  ActivityIndicator,
  Animated,
  Easing,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useAuth } from "../../lib/auth-context";
import { useMyMembership } from "../../lib/queries/family";
import { useChallengeResults, useMarkChallengeSeen } from "../../lib/queries/challenges";

const OUTLINE_OFFSETS: [number, number][] = [
  [-2, -2],
  [2, -2],
  [-2, 2],
  [2, 2],
  [0, -2],
  [0, 2],
  [-2, 0],
  [2, 0],
];

function OutlinedText({ children, style }: { children: React.ReactNode; style: any }) {
  return (
    <View>
      {OUTLINE_OFFSETS.map(([dx, dy], i) => (
        <Text
          key={i}
          style={[style, styles.outlineLayer, { color: "#000", top: dy, left: dx }]}
        >
          {children}
        </Text>
      ))}
      <Text style={[style, { color: "#FFD700" }]}>{children}</Text>
    </View>
  );
}

export default function ChallengeResults() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { session } = useAuth();
  const { data: membership } = useMyMembership(session?.user.id);
  const { data: results, isLoading } = useChallengeResults(id);
  const markSeen = useMarkChallengeSeen(membership?.id);

  const scale = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.spring(scale, { toValue: 1, friction: 4, tension: 60, useNativeDriver: true }).start(() => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, { toValue: 1.08, duration: 700, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
          Animated.timing(pulse, { toValue: 1, duration: 700, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        ])
      ).start();
    });
  }, []);

  async function handleContinue() {
    if (id) await markSeen.mutateAsync(id);
    router.replace("/home");
  }

  if (isLoading || !results) {
    return <ActivityIndicator style={{ marginTop: 60 }} />;
  }

  const [winner, ...rest] = results;

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} style={{ width: "100%" }}>
        <Animated.Text style={[styles.trophy, { transform: [{ scale: Animated.multiply(scale, pulse) }] }]}>
          🏆
        </Animated.Text>

        {winner ? (
          <>
            <OutlinedText style={styles.winnerName}>{winner.display_name}</OutlinedText>
            <OutlinedText style={styles.winnerPoints}>{winner.total_points} pts</OutlinedText>
          </>
        ) : (
          <Text style={styles.noWinner}>No results this challenge</Text>
        )}

        {rest.length > 0 && (
          <View style={{ width: "100%" }}>
            <Text style={styles.sectionTitle}>Final standings</Text>
            <View style={{ gap: 8 }}>
              {rest.map((item, index) => (
                <View key={item.family_member_id} style={styles.row}>
                  <Text style={styles.rank}>#{index + 2}</Text>
                  <Text style={styles.name}>{item.display_name}</Text>
                  <Text style={styles.points}>{item.total_points} pts</Text>
                </View>
              ))}
            </View>
          </View>
        )}
      </ScrollView>

      <Pressable style={styles.continueButton} onPress={handleContinue} disabled={markSeen.isPending}>
        {markSeen.isPending ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.continueButtonText}>
            {membership?.role === "owner" ? "Start new challenge" : "Continue"}
          </Text>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, paddingTop: 40 },
  scrollContent: { alignItems: "center", paddingBottom: 20 },
  trophy: { fontSize: 96, marginBottom: 12 },
  outlineLayer: { position: "absolute" },
  winnerName: { fontSize: 32, fontWeight: "800", textAlign: "center" },
  winnerPoints: { fontSize: 24, fontWeight: "800", textAlign: "center", marginTop: 4, marginBottom: 24 },
  noWinner: { fontSize: 18, color: "#888", marginBottom: 24 },
  sectionTitle: { fontSize: 14, fontWeight: "700", color: "#888", alignSelf: "flex-start", marginBottom: 8 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f7f7f9",
    borderRadius: 10,
    padding: 12,
    gap: 10,
  },
  rank: { fontSize: 14, fontWeight: "700", color: "#3d7cf4", width: 28 },
  name: { flex: 1, fontSize: 15, fontWeight: "600" },
  points: { fontSize: 15, fontWeight: "700" },
  continueButton: {
    backgroundColor: "#3d7cf4",
    borderRadius: 10,
    padding: 14,
    alignItems: "center",
    width: "100%",
    marginTop: 8,
  },
  continueButtonText: { color: "#fff", fontWeight: "600", fontSize: 16 },
});
