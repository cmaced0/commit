import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { useAppearance } from '@/features/appearance/useAppearance'
import { usePanelFill } from '@/components/ui/CabinetFrame'
import { fontSize, layout, lineWidth, palette, spacing, typeface } from '@/constants/theme'
import { glow } from '@/utils/glow'
import { readable } from '@/utils/color'

const STEPS = [
  { title: 'Create a room', body: 'Name it. You become the owner.' },
  { title: 'Invite people', body: 'Share an invite link. It is the only way in.' },
  { title: 'Send challenges', body: 'Pay out cubies, money or rewards.' },
]

// What the rooms page shows when the person is in no rooms yet: the big plus, plus a
// three-step primer so the panel is useful instead of empty. Scrolls on short screens.
export function RoomsEmpty({ onCreate }: { onCreate: () => void }) {
  const { primary, secondary } = useAppearance()
  const fill = usePanelFill()
  const stepColor = readable(secondary, palette.surface)
  const noteColor = readable(palette.muted, fill)

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      bounces={false}
    >
      <Pressable
        onPress={onCreate}
        accessibilityRole="button"
        accessibilityLabel="Create a room"
        style={[styles.plus, { borderColor: primary }, glow(primary, 'focus')]}
      >
        <Text style={[styles.plusGlyph, { color: readable(primary, palette.surface) }]}>+</Text>
      </Pressable>

      <Text style={styles.heading} maxFontSizeMultiplier={layout.maxFontScale}>
        Create a room
      </Text>
      <Text style={[styles.note, { color: noteColor }]} maxFontSizeMultiplier={layout.maxFontScale}>
        Rooms you are invited to will show up here too.
      </Text>

      <View style={styles.steps}>
        {STEPS.map((step, i) => (
          <View key={step.title} style={[styles.step, { borderColor: secondary }]}>
            <View style={[styles.num, { borderColor: secondary }]}>
              <Text style={[styles.numText, { color: stepColor }]}>{i + 1}</Text>
            </View>
            <View style={styles.stepText}>
              <Text style={styles.stepTitle} maxFontSizeMultiplier={layout.maxFontScale}>
                {step.title}
              </Text>
              <Text style={styles.stepBody} maxFontSizeMultiplier={layout.maxFontScale}>
                {step.body}
              </Text>
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
  },
  plus: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: lineWidth,
    backgroundColor: palette.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  plusGlyph: { ...typeface.body, fontSize: 56, lineHeight: 62 },
  heading: {
    ...typeface.body,
    color: palette.text,
    fontSize: fontSize.body + 3,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  note: { ...typeface.body, fontSize: 15, textAlign: 'center' },
  steps: { width: '100%', gap: spacing.sm, marginTop: spacing.lg },
  step: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderWidth: lineWidth,
    borderStyle: 'dashed',
    borderRadius: 14,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: palette.surface,
  },
  num: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: lineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  numText: { ...typeface.body, fontSize: 14 },
  stepText: { flex: 1 },
  stepTitle: { ...typeface.body, color: palette.text, fontSize: 15 },
  stepBody: { ...typeface.body, color: palette.text, opacity: 0.7, fontSize: 13, marginTop: 1 },
})
