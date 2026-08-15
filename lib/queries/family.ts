import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../supabase";

export function useMyMembership(userId: string | undefined) {
  return useQuery({
    queryKey: ["my-membership", userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("family_members")
        .select("*, families(*)")
        .eq("user_id", userId!)
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });
}

export function useCreateFamily() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (vars: { familyName: string; displayName: string }) => {
      const { data, error } = await supabase.rpc("create_family", {
        family_name: vars.familyName,
        owner_display_name: vars.displayName,
      });
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-membership"] });
    },
  });
}

export function useJoinFamily() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (vars: { code: string; displayName: string }) => {
      const { data, error } = await supabase.rpc("join_family_by_code", {
        code: vars.code,
        member_display_name: vars.displayName,
      });
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-membership"] });
    },
  });
}
