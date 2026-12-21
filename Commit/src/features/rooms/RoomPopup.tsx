import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { NeonButton } from '@/components/ui/NeonButton';
import { fontSize, lineWidth, palette, radius, spacing, typeface } from '@/constants/theme';
import { glow } from '@/utils/glow';
import { readable } from '@/utils/color';

type Props = {
  visible: boolean;
  title: string;
  subtitle?: string;
  color: string; // pure neon for the outline
  onClose: () => void;
  children?: ReactNode;
};

export function RoomPopup({ visible, title, subtitle, color, onClose, children }: Props) {
  if (!visible) return null;
  return (
    <View style={styles.overlay}>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Close" />
      <View style={[styles.card, { borderColor: color }, glow(color, 'soft')]}>
        <Text style={[styles.title, { color: readable(color, palette.surface) }]}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        <View style={styles.body}>{children}</View>
        <NeonButton label="Close" variant="secondary" onPress={onClose} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    padding: spacing.md,
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  card: {
    backgroundColor: palette.surface,
    borderWidth: lineWidth,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  title: { ...typeface.heading, fontSize: 24, textAlign: 'center' },
  subtitle: { ...typeface.body, fontSize: fontSize.body, color: palette.muted, textAlign: 'center' },
  body: { minHeight: 160 },
});