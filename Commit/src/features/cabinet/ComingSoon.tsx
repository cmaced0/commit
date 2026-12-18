import { StyleSheet, Text, View } from 'react-native'
import { Href, useRouter } from 'expo-router'
import { NeonButton } from '@/components/ui/NeonButton'
import { PanelGrid } from '@/components/ui/PanelGrid'
import { useAppearance } from '@/features/appearance/useAppearance'
import { fontSize, layout, lineWidth, palette, spacing, typeface } from '@/constants/theme'
import { glow } from '@/utils/glow'
import { useCabinetTitle } from './useCabinet'

type Props = {
  title: string // shown in the marquee and as the heading
  note?: string // one line under the heading
}

// Stand-in for every page that is wired up but not built yet (profile, options, new
// room, challenges, rewards, inbox). Replace the route's body when the real page exists.
export function ComingSoon({ title, note = 'This page is on its way.' }: Props) {
  const router = useRouter()
  const { primary } = useAppearance()
  useCabinetTitle(title)

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/' as Href))

  return (
    <View style={styles.root}>
      <PanelGrid />
      <View style={styles.center}>
        <View style={[styles.badge, { borderColor: primary }, glow(primary, 'soft')]}>
          <Text style={[styles.badgeText, { color: primary }]}>···</Text>
        </View>
        <Text style={styles.heading} maxFontSizeMultiplier={layout.maxFontScale}>
          {title}
        </Text>
        <Text style={styles.note} maxFontSizeMultiplier={layout.maxFontScale}>
          {note}
        </Text>
        <View style={styles.back}>
          <NeonButton label="Go back" onPress={goBack} variant="secondary" />
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  badge: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: lineWidth,
    backgroundColor: palette.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  badgeText: { ...typeface.body, fontSize: 28, letterSpacing: 2 },
  heading: {
    ...typeface.body,
    color: palette.text,
    fontSize: fontSize.body + 5,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  note: {
    ...typeface.body,
    color: palette.text,
    opacity: 0.75,
    fontSize: 15,
    textAlign: 'center',
  },
  back: { width: '100%', marginTop: spacing.xl },
})
