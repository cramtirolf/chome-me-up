import { useEffect, useRef } from "react";
import { router, usePathname } from "expo-router";
import { useAuth } from "./auth-context";
import { useMyMembership } from "./queries/family";
import { supabase } from "./supabase";

/**
 * Listens for the family's active challenge being completed in realtime and
 * jumps straight to the celebration screen, so members see it the instant
 * the owner completes a challenge (while the app is open), not just on
 * their next app launch.
 */
export function ChallengeWatcher() {
  const { session } = useAuth();
  const { data: membership } = useMyMembership(session?.user.id);
  const pathname = usePathname();

  const pathnameRef = useRef(pathname);
  pathnameRef.current = pathname;
  const membershipRef = useRef(membership);
  membershipRef.current = membership;

  useEffect(() => {
    const familyId = membership?.family_id;
    if (!familyId) return;

    const channel = supabase
      .channel(`challenges-${familyId}`)
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "challenges", filter: `family_id=eq.${familyId}` },
        (payload) => {
          const updated = payload.new as { id: string; ended_at: string | null };
          if (!updated.ended_at) return;
          if (membershipRef.current?.last_seen_challenge_id === updated.id) return;
          if (pathnameRef.current.startsWith("/challenge-results")) return;
          router.push(`/challenge-results/${updated.id}`);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [membership?.family_id]);

  return null;
}
