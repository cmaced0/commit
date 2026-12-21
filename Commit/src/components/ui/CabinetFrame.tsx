import { memo, ReactNode, useMemo, useState } from 'react'
import { LayoutChangeEvent, Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useAppearance } from '@/features/appearance/useAppearance'
import {
  cabinet,
  fontSize,
  layout,
  lineWidth,
  palette,
  spacing,
  typeface,
} from '@/constants/theme'
import { cabinetGeometry } from '@/utils/cabinetGeometry'
import { mix } from '@/utils/color'
import { withAlpha } from '@/utils/glow'

type Props = {
  title: string
  left?: ReactNode // top-left slot (profile button)
  right?: ReactNode // top-right slot (options button)
  deck?: ReactNode // bottom slot (control deck buttons)
  deckFullBleed?: boolean // deck fills the full width and runs to the bottom of the page
  onTitlePress?: () => void // makes the title tappable
  children: ReactNode // the center panel
}

// The panel color: the primary blended into the marble gray. It is OPAQUE on purpose.
// Anything that paints over the panel (like the Stack inside it) must use this same
// color, because a transparent screen lets the navigator's own default (white) through.
export function usePanelFill() {
  const { primary } = useAppearance()
  return mix(palette.bg, primary, cabinet.panelTint)
}

// Glow passes drawn under the sharp line. Every line (panel outline and the four legs)
// is the same path drawn with the same passes, so width and glow strength always match.
const GLOW_PASSES = [
  { width: 9, alpha: 0.1 },
  { width: 5, alpha: 0.22 },
] as const

type LinesProps = { path: string; width: number; height: number; color: string }

// The only SVG in the frame. Memoized, so a title change or a page re-render never
// redraws it: it updates only when the size, the path, or the palette changes.
const CabinetLines = memo(function CabinetLines({ path, width, height, color }: LinesProps) {
  return (
    <View style={styles.layer}>
      <Svg width={width} height={height}>
        {GLOW_PASSES.map((pass) => (
          <Path
            key={pass.width}
            d={path}
            fill="none"
            stroke={withAlpha(color, pass.alpha)}
            strokeWidth={pass.width}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}
        <Path
          d={path}
          fill="none"
          stroke={color}
          strokeWidth={lineWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    </View>
  )
})

// The arcade-cabinet shell: a title zone on top, a rounded center panel for the page,
// and a control-deck zone on the bottom. It has no product logic, so whatever sits in
// the slots is decided by the layout that uses it. The frame never scrolls; pages
// scroll inside the panel.
//
// Everything outside the panel is the plain page background. The panel is a normal
// View with an opaque fill, and one SVG on top draws all the glowing lines.
export function CabinetFrame({ title, left, right, deck, deckFullBleed, onTitlePress, children }: Props) {
  const insets = useSafeAreaInsets()
  const { primary } = useAppearance()
  const panelFill = usePanelFill()
  const [size, setSize] = useState({ w: 0, h: 0 })

  const onLayout = (e: LayoutChangeEvent) => {
    // Whole pixels only, so sub-pixel changes (browser resizing) don't cause re-renders
    const w = Math.round(e.nativeEvent.layout.width)
    const h = Math.round(e.nativeEvent.layout.height)
    setSize((s) => (s.w === w && s.h === h ? s : { w, h }))
  }

  const g = useMemo(
    () =>
      size.w > 0 && size.h > 0
        ? cabinetGeometry({
            width: size.w,
            height: size.h,
            insetTop: insets.top + spacing.sm,
            insetBottom: insets.bottom + spacing.sm,
            panelWidthRatio: cabinet.panelWidthRatio,
            marqueeShare: cabinet.marqueeFlex,
            panelShare: cabinet.panelFlex,
            deckShare: cabinet.deckFlex,
            minMarquee: cabinet.minMarquee,
            minDeck: cabinet.minDeck,
            radius: cabinet.panelRadius,
            joinAngle: cabinet.joinAngle,
          })
        : null,
    [size.w, size.h, insets.top, insets.bottom]
  )

  // Marquee and deck content line up with the panel's width, so it never touches a leg
  const slot = g ? { left: g.panel.x + spacing.sm, width: g.panel.w - spacing.sm * 2 } : null

  const titleText = (
    <Text
      style={[styles.title, onTitlePress && styles.titleTappable, { textShadowColor: primary }]}
      numberOfLines={1}
      adjustsFontSizeToFit
      accessibilityRole={onTitlePress ? undefined : 'header'}
      maxFontSizeMultiplier={layout.maxFontScale}
    >
      {title}
    </Text>
  )

  return (
    <View style={[styles.root, { paddingLeft: insets.left, paddingRight: insets.right }]}>
      <View style={styles.column} onLayout={onLayout}>
        {/* Marquee content */}
        {g && slot ? (
          <View
            style={[
              styles.slot,
              slot,
              { top: g.marqueeZone.top, height: g.marqueeZone.bottom - g.marqueeZone.top },
            ]}
          >
            <View style={styles.marqueeRow}>
              <View style={styles.side}>{left}</View>
               {onTitlePress ? (
                <Pressable
                  onPress={onTitlePress}
                  accessibilityRole="link"
                  accessibilityLabel={`${title}. Back to your rooms`}
                  style={(state) => [
                    styles.titleWrap,
                    (state.pressed || (state as { hovered?: boolean }).hovered) && { opacity: 0.7 },
                  ]}
                >
                  {titleText}
                </Pressable>
              ) : (
                titleText
              )}
              <View style={[styles.side, styles.sideRight]}>{right}</View>
            </View>
          </View>
        ) : null}

        {/* Deck content. Full bleed runs from the bottom of the panel to the bottom of the
            page, across the whole width. Otherwise it sits inside the panel width. */}
        {g && slot ? (
          deckFullBleed ? (
            <View
              style={[
                styles.slot,
                {
                  left: 0,
                  width: size.w,
                  top: g.panel.y + g.panel.h,
                  height: size.h - (g.panel.y + g.panel.h),
                },
              ]}
            >
              {deck}
            </View>
          ) : (
            <View
              style={[
                styles.slot,
                slot,
                {
                  top: g.deckZone.top,
                  height: g.deckZone.bottom - g.deckZone.top,
                  justifyContent: 'center',
                },
              ]}
            >
              {deck}
            </View>
          )
        ) : null}

        {/* The page. Always rendered, so the navigator inside never remounts. Until the
            first measurement it is invisible. */}
        <View
          style={[
            styles.panel,
            g
              ? {
                  left: g.panel.x,
                  top: g.panel.y,
                  width: g.panel.w,
                  height: g.panel.h,
                  borderRadius: g.panel.r,
                  backgroundColor: panelFill,
                }
              : styles.unmeasured,
          ]}
        >
          {children}
        </View>

        {/* Lines go above the content so their glow also shows on the inner side */}
        {g ? <CabinetLines path={g.linePath} width={size.w} height={size.h} color={primary} /> : null}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: palette.bg,
  },
  column: {
    flex: 1,
    width: '100%',
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
  },
  // The line layer covers the whole column and never takes touches
  layer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    pointerEvents: 'none',
  },
  slot: {
    position: 'absolute',
  },
  marqueeRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  side: {
    width: 44,
  },
  sideRight: {
    alignItems: 'flex-end',
  },
  title: {
    flex: 1,
    ...typeface.heading,
    color: palette.text,
    fontSize: fontSize.brand - 4,
    letterSpacing: 1,
    textAlign: 'center',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 12,
  },
  titleWrap: {
    flex: 1,
    justifyContent: 'center',
    ...(Platform.OS === 'web' ? ({ cursor: 'pointer' } as object) : null),
  },
  titleTappable: { flex: 0, width: '100%' },
  panel: {
    position: 'absolute',
    overflow: 'hidden',
  },
  unmeasured: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0,
  },
})