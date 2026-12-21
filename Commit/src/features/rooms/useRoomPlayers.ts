import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '@/lib/supabase';

export type RoomPlayer = {
  id: string;
  name: string;
  role: 'owner' | 'admin' | 'member';
};

type Row = { user_id: string; username: string; role: string };

export function useRoomPlayers(roomId: string | undefined) {
  const [players, setPlayers] = useState<RoomPlayer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const requestId = useRef(0);

  const refresh = useCallback(async () => {
    if (!roomId) return;
    const mine = ++requestId.current;
    setError(null);
    // Cast until `supabase gen types` includes get_room_players.
    const { data, error: rpcError } = await (supabase as any).rpc(
      'get_room_players',
      { p_room_id: roomId },
    );
    if (mine !== requestId.current) return; // a newer request won
    if (rpcError) {
      setError("Couldn't load the players. Try again.");
    } else {
      setPlayers(
        ((data ?? []) as Row[]).map((r) => ({
          id: r.user_id,
          name: r.username,
          role: (['owner', 'admin'].includes(r.role) ? r.role : 'member') as RoomPlayer['role'],
        })),
      );
    }
    setLoading(false);
  }, [roomId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { players, loading, error, refresh };
}