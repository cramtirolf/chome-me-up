import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../supabase";

export function useLatestCompletedChallenge(familyId: string | undefined) {
  return useQuery({
    queryKey: ["latest-completed-challenge", familyId],
    enabled: !!familyId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("challenges")
        .select("*")
        .eq("family_id", familyId!)
        .not("ended_at", "is", null)
        .order("ended_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });
}

export function useChallengeResults(challengeId: string | undefined) {
  return useQuery({
    queryKey: ["challenge-results", challengeId],
    enabled: !!challengeId,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("get_challenge_results", {
        target_challenge_id: challengeId!,
      });
      if (error) throw error;
      return data;
    },
  });
}

export function useCompleteChallenge(familyId: string | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.rpc("complete_challenge", {
        target_family_id: familyId!,
      });
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["scores", familyId] });
      queryClient.invalidateQueries({ queryKey: ["latest-completed-challenge", familyId] });
      queryClient.invalidateQueries({ queryKey: ["today-completions", familyId] });
    },
  });
}

export function useMarkChallengeSeen(memberId: string | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (challengeId: string) => {
      const { error } = await supabase
        .from("family_members")
        .update({ last_seen_challenge_id: challengeId })
        .eq("id", memberId!);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-membership"] });
    },
  });
}
