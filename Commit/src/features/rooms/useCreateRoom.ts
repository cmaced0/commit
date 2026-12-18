import { useCallback, useRef, useState } from 'react';

import { supabase } from '@/lib/supabase';

export const ROOM_NAME_MAX = 60;

type CreateResult = { roomId: string | null; error: string | null };

/**
 * Creates a room through the `create_room(name)` database function.
 * Clients cannot write to rooms or room_members directly (section 9.3).
 */
export function useCreateRoom() {
  const [creating, setCreating] = useState(false);
  const busy = useRef(false); // ref guard against double taps

  const createRoom = useCallback(async (raw: string): Promise<CreateResult> => {
    if (busy.current) return { roomId: null, error: null };

    const name = raw.trim();
    if (name.length < 1) {
      return { roomId: null, error: 'Give your room a name.' };
    }
    if (name.length > ROOM_NAME_MAX) {
      return { roomId: null, error: `Keep the name to ${ROOM_NAME_MAX} characters or fewer.` };
    }

    busy.current = true;
    setCreating(true);
    try {
      const { data, error } = await supabase.rpc('create_room', { name });
      if (error) {
        // Raw backend text is never shown.
        return { roomId: null, error: "Couldn't create the room. Please try again." };
      }
      // Assumes create_room returns the new room's id (uuid).
      return { roomId: typeof data === 'string' ? data : null, error: null };
    } catch {
      return { roomId: null, error: "Couldn't create the room. Check your connection and try again." };
    } finally {
      busy.current = false;
      setCreating(false);
    }
  }, []);

  return { createRoom, creating };
}