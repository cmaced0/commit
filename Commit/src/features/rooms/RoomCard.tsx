import { Pressable, StyleSheet, Text, View } from 'react-native'
import { useAppearance } from '@/features/appearance/useAppearance'
import { fontSize, layout, lineWidth, palette, radius, spacing, typeface } from '@/constants/theme'
import { glow, withAlpha } from '@/utils/glow'
import { mix, readable } from '@/utils/color'
import { RoomRole, RoomSummary } from './useRooms'

type Props = { room: RoomSummary; onPress: () => void }

const SUBTITLE: Record<RoomRole, string> = {
  owner: 'You own this room',
  admin: 'You help run this room',
  member: 'Member',
}

// One row in the rooms list: name, a one-line role description, and (for owners and
// admins) a chip in the secondary color. Text in palette colors goes through readable()
// so it stays legible on every palette, while outlines and glows keep the pure neon.
export function RoomCard({ room, onPress }: Props) {
  const { primary, secondary } = useAppearance()
  const chipText = readable(secondary, palette.surface)
  const chevron = readable(primary, palette.surface)

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Open room ${room.name}`}
      style={({ pressed }) => [
        styles.card,
        {
          borderColor: withAlpha(primary, 0.6),
          backgroundColor: pressed ? mix(palette.surface, primary, 0.18) : palette.surface,
        },
        glow(primary, 'soft'),
      ]}
    >
      <View style={styles.text}>
        <Text style={styles.name} numberOfLines={1} maxFontSizeMultiplier={layout.maxFontScale}>
          {room.name}
        </Text>
        <Text
          style={styles.subtitle}
          numberOfLines={1}
          maxFontSizeMultiplier={layout.maxFontScale}
        >
          {SUBTITLE[room.role]}
        </Text>
      </View>

      {room.role !== 'member' ? (
        <View style={[styles.chip, { borderColor: secondary }]}>
          <Text style={[styles.chipText, { color: chipText }]} maxFontSizeMultiplier={layout.maxFontScale}>
            {room.role}
          </Text>
        </View>
      ) : null}

      <Text style={[styles.chevron, { color: chevron }]} accessibilityElementsHidden>
        ›
      </Text>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  card: {
    minHeight: layout.controlHeight + 8,
    borderWidth: lineWidth,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  text: {
    flex: 1,
  },
  name: {
    ...typeface.body,
    color: palette.text,
    fontSize: fontSize.body,
  },
  subtitle: {
    ...typeface.body,
    color: palette.text,
    opacity: 0.7,
    fontSize: 13,
    marginTop: 2,
  },
  chip: {
    borderWidth: lineWidth,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 2,
  },
  chipText: {
    ...typeface.body,
    fontSize: 13,
    textTransform: 'capitalize',
  },
  chevron: {
    ...typeface.body,
    fontSize: 28,
    lineHeight: 30,
  },
})
