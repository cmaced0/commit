import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { spacing } from '@/constants/theme';
import { useAppearance } from '@/features/appearance/useAppearance';
import { BUBBLE_SIZE, PlayerBubble } from './PlayerBubble';
import type { ChallengePlayer } from './types';

type Props = {
  players: ChallengePlayer[];
  selectedId: string | null; // null = all
  onSelect: (id: string | null) => void;
};

const GAP = spacing.sm;

export function PlayerFilterRow({ players, selectedId, onSelect }: Props) {
  const { primary, secondary } = useAppearance();
  const [width, setWidth] = useState(0);
  const [expanded, setExpanded] = useState(false);

  const slots = Math.max(3, Math.floor((width + GAP) / (BUBBLE_SIZE + GAP)));
  const overflows = players.length + 1 > slots; // +1 for "All"

  let shown = players;
  if (overflows && !expanded) {
    const room = slots - 2; // "All" and "+"
    shown = players.slice(0, room);
    // Keep the active filter visible even if it normally lives under "+".
    const active = players.find((p) => p.id === selectedId);
    if (active && !shown.includes(active)) shown = [...shown.slice(0, room - 1), active];
  }

  return (
    <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      {width > 0 && (
        <View style={[styles.row, expanded && styles.wrap]}>
          <PlayerBubble
            label="All"
            symbol="★"
            color={primary}
            selected={selectedId === null}
            onPress={() => onSelect(null)}
          />
          {shown.map((p) => (
            <PlayerBubble
              key={p.id}
              label={p.name}
              avatarUrl={p.avatarUrl}
              color={primary}
              selected={selectedId === p.id}
              onPress={() => onSelect(p.id)}
            />
          ))}
          {overflows && (
            <PlayerBubble
              label={expanded ? 'Less' : 'More'}
              symbol={expanded ? '−' : '+'}
              color={secondary}
              onPress={() => setExpanded((v) => !v)}
            />
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: GAP, paddingVertical: spacing.xs },
  wrap: { flexWrap: 'wrap' },
});