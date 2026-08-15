import { ActivityIndicator, View } from "react-native";
import { Redirect } from "expo-router";
import { useAuth } from "../lib/auth-context";
import { useMyMembership } from "../lib/queries/family";
import { useLatestCompletedChallenge } from "../lib/queries/challenges";

export default function Index() {
  const { session, loading: authLoading } = useAuth();
  const { data: membership, isLoading: membershipLoading } = useMyMembership(session?.user.id);
  const { data: latestChallenge, isLoading: challengeLoading } = useLatestCompletedChallenge(
    membership?.family_id
  );

  if (authLoading || (session && membershipLoading) || (membership && challengeLoading)) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator />
      </View>
    );
  }

  if (!session) return <Redirect href="/welcome" />;
  if (!membership) {
    return session.user.is_anonymous ? <Redirect href="/join-family" /> : <Redirect href="/create-family" />;
  }
  if (latestChallenge && latestChallenge.id !== membership.last_seen_challenge_id) {
    return <Redirect href={`/challenge-results/${latestChallenge.id}`} />;
  }
  return <Redirect href="/home" />;
}
