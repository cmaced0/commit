import { Href, usePathname, useRouter } from 'expo-router'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { useAppearance } from '@/features/appearance/useAppearance'
import { layout, lineWidth, palette, radius, typeface } from '@/constants/theme'
import { glow } from '@/utils/glow'
import { mix } from '@/utils/color'

type Item = {
  key: string
  label: string
  to: (roomId: string) => string
}

// Every button is live. Pages that are not built yet render <ComingSoon /> until they are.
const ITEMS: Item[] = [
  { key: 'rooms', label: 'Rooms', to: () => '/' },
  { key: 'challenges', label: 'Challenges', to: (id) => `/room/${id}/challenges` },
  { key: 'rewards', label: 'Rewards', to: (id) => `/room/${id}/rewards` },
  { key: 'inbox', label: 'Inbox', to: (id) => `/room/${id}/inbox` },
]

// Navigation buttons for the control deck. Only rendered once a room is chosen.
// They use the secondary color for the outline; labels stay near-white so they are
// legible on every palette.
export function DeckNav({ roomId }: { roomId: string }) {
  const router = useRouter()
  const pathname = usePathname()
  const { secondary } = useAppearance()

  return (
    <View style={styles.row}>
      {ITEMS.map((item) => {
        const target = item.to(roomId)
        const active = item.key !== 'rooms' && pathname.startsWith(target)

        return (
          <Pressable
            key={item.key}
            onPress={() => router.push(target as Href)}
            accessibilityRole="button"
            accessibilityLabel={item.label}
            accessibilityState={{ selected: active }}
            style={({ pressed }) => [
              styles.key,
              {
                borderColor: secondary,
                backgroundColor:
                  pressed || active ? mix(palette.surface, secondary, 0.2) : palette.surface,
              },
              glow(secondary, 'soft'),
            ]}
          >
            <Text
              style={styles.label}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.85}
              maxFontSizeMultiplier={layout.maxFontScale}
            >
              {item.label}
            </Text>
          </Pressable>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 8,
  },
  key: {
    flex: 1,
    minHeight: layout.controlHeight,
    borderWidth: lineWidth,
    borderRadius: radius.lg,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    ...typeface.body,
    color: palette.text,
    fontSize: 13,
    letterSpacing: 0.5,
  },
})
