import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../supabase";

export function useCompletions(choreId: string | undefined) {
  return useQuery({
    queryKey: ["completions", choreId],
    enabled: !!choreId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("chore_completions")
        .select("*, family_members(display_name), chore_feedback(*, family_members(display_name))")
        .eq("chore_id", choreId!)
        .order("completed_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useAddFeedback(completionId: string, choreId: string | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (vars: { givenBy: string; rating?: number; comment?: string }) => {
      const { data, error } = await supabase
        .from("chore_feedback")
        .insert({
          completion_id: completionId,
          given_by: vars.givenBy,
          rating: vars.rating,
          comment: vars.comment,
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["completions", choreId] });
    },
  });
}
