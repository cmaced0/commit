import { useState } from 'react'
import { LayoutChangeEvent, StyleSheet, View } from 'react-native'
import Svg, { Line } from 'react-native-svg'
import { useAppearance } from '@/features/appearance/useAppearance'
import { withAlpha } from '@/utils/glow'

const ROWS = 9
const COLS = 9

// A faint perspective floor (retro "outrun" grid) for the lower part of the panel, so
// empty space reads as intentional instead of dead. Drawn in the primary color at very
// low opacity, never receives touches, and sits behind whatever the page renders.
// Place it as the FIRST child of a page's root view.
export function PanelGrid() {
  const { primary } = useAppearance()
  const [size, setSize] = useState({ w: 0, h: 0 })

  const onLayout = (e: LayoutChangeEvent) => {
    // Rounded so browser resizing does not re-render on every sub-pixel change
    const w = Math.round(e.nativeEvent.layout.width)
    const h = Math.round(e.nativeEvent.layout.height)
    setSize((s) => (s.w === w && s.h === h ? s : { w, h }))
  }

  const { w, h } = size
  const horizon = h * 0.5

  const lines: { key: string; x1: number; y1: number; x2: number; y2: number; a: number }[] = []

  // Horizontal lines bunch up toward the horizon and fade out there
  for (let i = 1; i <= ROWS; i++) {
    const t = i / ROWS
    const y = horizon + (h - horizon) * t * t
    lines.push({ key: `h${i}`, x1: 0, y1: y, x2: w, y2: y, a: 0.04 + 0.1 * t })
  }

  // Vertical lines fan out from a vanishing point on the horizon
  for (let j = 0; j <= COLS; j++) {
    const bottomX = (j / COLS) * w * 2.2 - w * 0.6
    lines.push({ key: `v${j}`, x1: w / 2, y1: horizon, x2: bottomX, y2: h, a: 0.1 })
  }

  return (
    // The View measures itself; the Svg inside is sized from that measurement
    <View style={styles.fill} pointerEvents="none" onLayout={onLayout}>
      {w > 0 ? (
        <Svg width={w} height={h}>
          {lines.map((l) => (
            <Line
              key={l.key}
              x1={l.x1}
              y1={l.y1}
              x2={l.x2}
              y2={l.y2}
              stroke={withAlpha(primary, l.a)}
              strokeWidth={1}
            />
          ))}
        </Svg>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  fill: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
})
