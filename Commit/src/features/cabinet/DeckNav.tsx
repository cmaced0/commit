import { Pressable, StyleSheet, Text, View } from 'react-native';
import { usePathname, useRouter, type Href } from 'expo-router';
import { useAppearance } from '@/features/appearance/useAppearance';
import { fontSize, lineWidth, palette, radius, spacing, typeface } from '@/constants/theme';
import { glow } from '@/utils/glow';
import { mix } from '@/utils/color';

export function DeckNav({ roomId }: { roomId: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const { secondary } = useAppearance();
  const base = `/room/${roomId}`;

  const items = [
    { key: 'challenges', label: 'Challenges', href: `${base}/challenges`, active: pathname.startsWith(`${base}/challenges`), big: false },
    { key: 'fight', label: 'Fight', href: base, active: pathname === base || pathname === `${base}/`, big: true },
    { key: 'rewards', label: 'Rewards', href: `${base}/rewards`, active: pathname.startsWith(`${base}/rewards`), big: false },
  ];

  return (
    <View style={styles.row}>
      {items.map((item) => (
        <Pressable
          key={item.key}
          accessibilityRole="button"
          accessibilityState={{ selected: item.active }}
          onPress={() => {
            if (!item.active) router.replace(item.href as Href);
          }}
          style={({ pressed }) => [
            styles.button,
            item.big ? styles.big : styles.small,
            {
              borderColor: secondary,
              backgroundColor: item.active || pressed ? mix(palette.surface, secondary, 0.2) : palette.surface,
            },
            (item.active ? glow(secondary, 'focus') : item.big ? glow(secondary, 'soft') : null),
          ]}
        >
          <Text style={[styles.label, item.big && styles.bigLabel]} numberOfLines={1}>
            {item.label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, width: '100%' },
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: lineWidth,
    borderRadius: radius.md,
  },
  small: { flex: 1, height: 56 },
  big: { flex: 1.35, height: 66 },
  label: { ...typeface.body, fontSize: 15, color: palette.text },
  bigLabel: { fontSize: 20 },
});