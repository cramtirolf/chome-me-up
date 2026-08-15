import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../supabase";

export function useChores(familyId: string | undefined) {
  return useQuery({
    queryKey: ["chores", familyId],
    enabled: !!familyId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("chores")
        .select("*")
        .eq("family_id", familyId!)
        .eq("is_active", true)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useChore(choreId: string | undefined) {
  return useQuery({
    queryKey: ["chore", choreId],
    enabled: !!choreId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("chores")
        .select("*")
        .eq("id", choreId!)
        .single();
      if (error) throw error;
      return data;
    },
  });
}

export function useCreateChore(familyId: string | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (vars: { title: string; points: number; createdBy: string }) => {
      const { data, error } = await supabase
        .from("chores")
        .insert({
          family_id: familyId!,
          title: vars.title,
          points: vars.points,
          created_by: vars.createdBy,
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["chores", familyId] });
    },
  });
}

export function useUpdateChore(choreId: string, familyId: string | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (vars: { title: string; points: number }) => {
      const { data, error } = await supabase
        .from("chores")
        .update({ title: vars.title, points: vars.points })
        .eq("id", choreId)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["chore", choreId] });
      queryClient.invalidateQueries({ queryKey: ["chores", familyId] });
    },
  });
}

export function useDeleteChore(choreId: string, familyId: string | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("chores").delete().eq("id", choreId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["chores", familyId] });
    },
  });
}

export function useTodayCompletionCounts(familyId: string | undefined) {
  return useQuery({
    queryKey: ["today-completions", familyId],
    enabled: !!familyId,
    queryFn: async () => {
      const startOfToday = new Date();
      startOfToday.setHours(0, 0, 0, 0);

      const { data, error } = await supabase
        .from("chore_completions")
        .select("chore_id, chores!inner(family_id)")
        .eq("chores.family_id", familyId!)
        .gte("completed_at", startOfToday.toISOString());
      if (error) throw error;

      const counts: Record<string, number> = {};
      for (const row of data) {
        counts[row.chore_id] = (counts[row.chore_id] ?? 0) + 1;
      }
      return counts;
    },
  });
}

export function useCompleteChore(choreId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (vars: { completedBy: string; note?: string }) => {
      const { data, error } = await supabase
        .from("chore_completions")
        .insert({ chore_id: choreId, completed_by: vars.completedBy, note: vars.note })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["completions", choreId] });
      queryClient.invalidateQueries({ queryKey: ["scores"] });
      queryClient.invalidateQueries({ queryKey: ["today-completions"] });
    },
  });
}
