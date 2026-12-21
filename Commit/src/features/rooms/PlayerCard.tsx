import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useAppearance } from '@/features/appearance/useAppearance';
import { fontSize, lineWidth, palette, radius, spacing, typeface } from '@/constants/theme';
import { glow, withAlpha } from '@/utils/glow';
import { mix, readable } from '@/utils/color';
import type { RoomPlayer } from './useRoomPlayers';

type Props = { player: RoomPlayer; selected: boolean; onPress: () => void };

export function PlayerCard({ player, selected, onPress }: Props) {
  const { primary, secondary } = useAppearance();
  const nameInitial = (player.name.trim()[0] ?? '?').toUpperCase();
  const primaryText = readable(primary, palette.surface);
  const chipText = readable(secondary, palette.surface);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${player.name}${selected ? ', selected' : ''}`}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          borderColor: selected ? primary : withAlpha(primary, 0.55),
          backgroundColor: pressed || selected ? mix(palette.surface, primary, 0.14) : palette.surface,
        },
        selected && glow(primary, 'focus'),
      ]}
    >
      <View style={[styles.avatar, { borderColor: primary }]}>
        <Text style={[styles.initial, { color: primaryText }]}>{nameInitial}</Text>
      </View>
      <Text style={styles.name} numberOfLines={1}>
        {player.name}
      </Text>
      {player.role !== 'member' && (
        <View style={[styles.chip, { borderColor: secondary }]}>
          <Text style={[styles.chipText, { color: chipText }]}>{player.role}</Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 64,
    paddingHorizontal: spacing.md,
    borderWidth: lineWidth,
    borderRadius: radius.md,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: lineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initial: { ...typeface.heading, fontSize: 18 },
  name: { ...typeface.body, flex: 1, fontSize: fontSize.body, color: palette.text },
  chip: {
    borderWidth: lineWidth,
    borderRadius: 999,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  chipText: { ...typeface.body, fontSize: 13 },
});