import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useAppearance } from '@/features/appearance/useAppearance';
import { fontSize, lineWidth, palette, radius, spacing, typeface } from '@/constants/theme';
import { withAlpha } from '@/utils/glow';
import { mix, readable } from '@/utils/color';

type Props = { onPress?: () => void };

export function AddPlayerCard({ onPress }: Props) {
  const { primary, secondary } = useAppearance();
  const plusColor = readable(secondary, palette.surface);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Add a player"
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          borderColor: withAlpha(secondary, 0.8),
          backgroundColor: pressed ? mix(palette.surface, primary, 0.14) : palette.surface,
        },
      ]}
    >
      <View style={[styles.avatar, { borderColor: secondary }]}>
        <Text style={[styles.plus, { color: plusColor }]}>+</Text>
      </View>
      <Text style={styles.name} numberOfLines={1}>
        Add a player
      </Text>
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
    borderStyle: 'dashed',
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
  plus: { ...typeface.heading, fontSize: 22, lineHeight: 26 },
  name: { ...typeface.body, flex: 1, fontSize: fontSize.body, color: palette.text },
});