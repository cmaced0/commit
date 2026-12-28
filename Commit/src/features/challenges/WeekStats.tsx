import { StyleSheet, Text, View } from 'react-native';
import { layout, palette, spacing, typeface } from '@/constants/theme';
import { useAppearance } from '@/features/appearance/useAppearance';
import { readable } from '@/utils/color';
import { formatMoney } from './format';

type Props = { done: number; open: number; money: number; cubies: number };

export function WeekStats({ done, open, money, cubies }: Props) {
  const { primary, secondary } = useAppearance();
  const total = done + open;
  const ratio = total === 0 ? 0 : done / total;
  const scale = layout.maxFontScale;

  return (
    <View style={styles.wrap}>
      <View style={styles.line}>
        <Text style={styles.label} maxFontSizeMultiplier={scale}>Follow-through</Text>
        <Text style={styles.label} maxFontSizeMultiplier={scale}>
          {total === 0 ? 'Nothing accepted yet' : `${done} of ${total} done`}
        </Text>
      </View>
      <View
        style={styles.track}
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 0, max: 100, now: Math.round(ratio * 100) }}
      >
        <View style={[styles.fill, { width: `${ratio * 100}%`, backgroundColor: primary }]} />
      </View>
      <View style={styles.line}>
        <View style={styles.stat}>
          <Text style={[styles.value, { color: readable(secondary, palette.surface) }]} maxFontSizeMultiplier={scale}>
            {formatMoney(money)}
          </Text>
          <Text style={styles.label} maxFontSizeMultiplier={scale}>Money this week</Text>
        </View>
        <View style={styles.stat}>
          <Text style={[styles.value, { color: readable(secondary, palette.surface) }]} maxFontSizeMultiplier={scale}>
            {cubies}
          </Text>
          <Text style={styles.label} maxFontSizeMultiplier={scale}>Cubies this week</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  line: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sm },
  label: { ...typeface.body, fontSize: 13, color: palette.muted },
  track: { height: 10, borderRadius: 5, backgroundColor: palette.vein, overflow: 'hidden' },
  fill: { height: '100%' },
  stat: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.surface,
  },
  value: { ...typeface.body, fontSize: 22 },
});