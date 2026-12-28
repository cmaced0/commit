import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { fontSize, layout, palette, typeface } from '@/constants/theme';
import { glow } from '@/utils/glow';
import { readable } from '@/utils/color';

export const BUBBLE_SIZE = 52; // above the 48px finger target

type Props = {
  label: string;
  color: string;
  onPress: () => void;
  symbol?: string; // overrides the initial (All, +)
  avatarUrl?: string | null;
  selected?: boolean;
  caption?: string; // small status line, e.g. "accepted"
};

export function PlayerBubble({ label, color, onPress, symbol, avatarUrl, selected, caption }: Props) {
  const textColor = readable(color, palette.surface);
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={caption ? `${label}, ${caption}` : label}
      accessibilityState={{ selected: !!selected }}
      style={({ pressed }) => [styles.wrap, pressed && styles.pressed]}
    >
      <View
        style={[
          styles.circle,
          { borderColor: color },
          glow(color, selected ? 'focus' : 'soft'),
          selected && styles.selected,
        ]}
      >
        {avatarUrl ? (
          <Image source={{ uri: avatarUrl }} style={styles.image} />
        ) : (
          <Text style={[styles.symbol, { color: textColor }]} maxFontSizeMultiplier={1}>
            {symbol ?? label.trim().charAt(0).toUpperCase()}
          </Text>
        )}
      </View>
      <Text
        numberOfLines={1}
        maxFontSizeMultiplier={layout.maxFontScale}
        style={[styles.label, { color: selected ? textColor : palette.muted }]}
      >
        {label}
      </Text>
      {caption ? (
        <Text numberOfLines={1} maxFontSizeMultiplier={layout.maxFontScale} style={styles.caption}>
          {caption}
        </Text>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { width: BUBBLE_SIZE, alignItems: 'center' },
  pressed: { transform: [{ scale: 1.08 }] },
  circle: {
    width: BUBBLE_SIZE,
    height: BUBBLE_SIZE,
    borderRadius: BUBBLE_SIZE / 2,
    borderWidth: 1,
    backgroundColor: palette.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selected: { borderWidth: 2 },
  image: { width: BUBBLE_SIZE - 6, height: BUBBLE_SIZE - 6, borderRadius: BUBBLE_SIZE / 2 },
  symbol: { ...typeface.body, fontSize: fontSize.input },
  label: { ...typeface.body, fontSize: 13, marginTop: 4, maxWidth: BUBBLE_SIZE + 6 },
  caption: { ...typeface.body, fontSize: 13, color: palette.muted },
});