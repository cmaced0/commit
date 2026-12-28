import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { supabase } from '@/lib/supabase';
import type { Challenge, ChallengeCommit } from './types';

export function useChallenges(roomId: string | undefined) {
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [commits, setCommits] = useState<ChallengeCommit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [responding, setResponding] = useState(false);
  const busy = useRef(false);

  const refresh = useCallback(async () => {
    if (!roomId) return;
    // TODO: drop the cast once `supabase gen types` includes these tables.
    const db = supabase as any;
    const [c, k] = await Promise.all([
      db
        .from('challenges')
        .select('id, name, description, type, amount, created_by, rewards(name)')
        .eq('room_id', roomId)
        .order('created_on', { ascending: false }),
      db
        .from('commits')
        .select('id, challenge_id, sender_id, receiver_id, status, amount_snapshot, completed_at')
        .eq('room_id', roomId)
        .eq('type', 'challenge'),
    ]);

    if (c.error || k.error) {
      setError("Couldn't load challenges.");
    } else {
      setError(null);
      setChallenges(
        c.data.map((row: any) => ({
          id: row.id,
          name: row.name,
          description: row.description,
          type: row.type,
          amount: row.amount,
          rewardName: row.rewards?.name ?? null,
          createdBy: row.created_by,
        })),
      );
      setCommits(
        k.data.map((row: any) => ({
          id: row.id,
          challengeId: row.challenge_id,
          senderId: row.sender_id,
          receiverId: row.receiver_id,
          status: row.status,
          amountSnapshot: row.amount_snapshot,
          completedAt: row.completed_at,
        })),
      );
    }
    setLoading(false);
  }, [roomId]);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  const respond = useCallback(
    async (commitId: string, accept: boolean): Promise<string | null> => {
      if (busy.current) return null;
      busy.current = true;
      setResponding(true);
      const { error: rpcError } = await (supabase as any).rpc('respond_to_commit', {
        p_commit_id: commitId,
        p_accept: accept,
      });
      await refresh();
      busy.current = false;
      setResponding(false);
      return rpcError ? "That didn't go through. Try again." : null;
    },
    [refresh],
  );

  return { challenges, commits, loading, error, refresh, respond, responding };
}