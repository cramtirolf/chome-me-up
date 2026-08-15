import { useQuery } from "@tanstack/react-query";
import { supabase } from "../supabase";

export function useMemberScores(familyId: string | undefined) {
  return useQuery({
    queryKey: ["scores", familyId],
    enabled: !!familyId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("member_scores")
        .select("*")
        .eq("family_id", familyId!)
        .order("total_points", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}
