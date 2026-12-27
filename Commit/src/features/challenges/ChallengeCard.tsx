import { useRef, useState } from 'react';
import { Animated, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { fontSize, layout, palette, spacing, typeface } from '@/constants/theme';
import { glow } from '@/utils/glow';
import { mix, readable } from '@/utils/color';
import { valueLabel } from './format';
import { useTypeColor } from './useTypeColor';
import type { Challenge } from './types';

const LINE = 20;
const TYPE_NAME = { cubies: 'Cubies', money: 'Money', connected: 'Reward' } as const;

type Props = { challenge: Challenge; needsAnswer: boolean; onPress: () => void };

export function ChallengeCard({ challenge, needsAnswer, onPress }: Props) {
  const color = useTypeColor()(challenge.type);
  const fill = mix(palette.surface, color, 0.14);
  const accent = readable(color, fill);
  const scale = useRef(new Animated.Value(1)).current;
  const [long, setLong] = useState(false);

  const balloon = (toValue: number) =>
    Animated.spring(scale, {
      toValue,
      friction: 4,
      tension: 140,
      useNativeDriver: Platform.OS !== 'web',
    }).start();

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        onPress={onPress}
        onPressIn={() => balloon(1.04)}
        onPressOut={() => balloon(1)}
        accessibilityRole="button"
        style={[styles.card, { borderColor: color, backgroundColor: fill }, glow(color, 'soft')]}
      >
        <View style={styles.top}>
          <Text numberOfLines={2} style={styles.title} maxFontSizeMultiplier={layout.maxFontScale}>
            {challenge.name}
          </Text>
          <Text numberOfLines={2} style={[styles.value, { color: accent }]} maxFontSizeMultiplier={layout.maxFontScale}>
            {valueLabel(challenge)}
          </Text>
        </View>

        {challenge.description ? (
          <View>
            <Text numberOfLines={2} style={styles.description} maxFontSizeMultiplier={layout.maxFontScale}>
              {challenge.description}
            </Text>
            {/* Invisible full-length copy: onTextLayout doesn't fire on web, onLayout does. */}
            <Text
              style={[styles.description, styles.measure]}
              maxFontSizeMultiplier={layout.maxFontScale}
              onLayout={(e) => {
                const limit = LINE * 2 + 2;
                setLong(e.nativeEvent.layout.height > limit);
              }}
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
              aria-hidden
            >
              {challenge.description}
            </Text>
            {long ? (
              <Text style={[styles.meta, { color: accent }]} maxFontSizeMultiplier={layout.maxFontScale}>
                more
              </Text>
            ) : null}
          </View>
        ) : null}

        <Text style={[styles.meta, { color: palette.muted }]} maxFontSizeMultiplier={layout.maxFontScale}>
          {TYPE_NAME[challenge.type]}
          {needsAnswer ? ' · Waiting on you' : ''}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: 20, padding: spacing.md, gap: spacing.sm, minHeight: 112 },
  top: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  title: { ...typeface.body, flex: 1, fontSize: fontSize.input, color: palette.text },
  value: { ...typeface.body, fontSize: fontSize.body, maxWidth: '45%', textAlign: 'right' },
  description: { ...typeface.body, fontSize: 15, lineHeight: LINE, color: palette.text },
  measure: { position: 'absolute', top: 0, left: 0, right: 0, opacity: 0, pointerEvents: 'none' },
  meta: { ...typeface.body, fontSize: 13 },
});