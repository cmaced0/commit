import { useMemo, useState } from 'react'
import { LayoutChangeEvent, Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import Svg, { Defs, LinearGradient, Path, Polygon, Stop } from 'react-native-svg'
import { usePathname, useRouter, type Href } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useAppearance } from '@/features/appearance/useAppearance'
import { cabinet, lineWidth, palette, typeface } from '@/constants/theme'
import { BEND, legLean } from '@/utils/cabinetGeometry'
import { glow, withAlpha } from '@/utils/glow'

type Key = 'challenges' | 'fight' | 'rewards'
type Pt = [number, number]

// The dividers lean outward going down, like the legs, but never more than this, so the
// side buttons keep room for their labels.
const DIVIDER_LEAN = (14 * Math.PI) / 180
// Half the width of Fight at the top, as a share of the panel width
const FIGHT_HALF = 0.19
// Same glow passes as the frame lines, so the dividers look like part of the same drawing
const GLOW_PASSES = [
  { width: 9, alpha: 0.1 },
  { width: 5, alpha: 0.22 },
] as const

// Fill strength (top, bottom) of each button in each state
const LEVELS = {
  side: { idle: [0.03, 0.16], on: [0.12, 0.36], lit: [0.14, 0.42] },
  fight: { idle: [0.1, 0.32], on: [0.2, 0.5], lit: [0.22, 0.55] },
} as const

const pts = (a: Pt[]) => a.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')

function boxOf(points: Pt[], H: number) {
  const xs = points.map((p) => p[0])
  const left = Math.floor(Math.min(...xs))
  const right = Math.ceil(Math.max(...xs))
  const clip =
    'polygon(' +
    points.map(([x, y]) => `${(x - left).toFixed(1)}px ${y.toFixed(1)}px`).join(', ') +
    ')'
  return { left, width: right - left, height: H, clip }
}

// All the deck's shapes, in local pixels: x from the left edge of the page, y from the
// bottom edge of the panel. Pure math, same lean as the frame's legs.
function buildShapes(W: number, H: number) {
  const panelW = W * cabinet.panelWidthRatio
  const L = (W - panelW) / 2
  const lean = legLean(cabinet.joinAngle)
  const sin = Math.sin(lean)
  const cos = Math.cos(lean)
  const tan = Math.max(sin / cos, 0.001)
  const m = ([x, y]: Pt): Pt => [W - x, y]

  // Outer edge of the left button: the left leg continued below the panel, until it
  // leaves the screen, then the screen edge itself
  const bx = Math.max(0, L - sin * BEND)
  const by = cos * BEND
  const yEdge = by + bx / tan
  const reachesEdge = yEdge < H
  const outer: Pt[] = reachesEdge
    ? [[L, 0], [bx, by], [0, yEdge], [0, H]]
    : [[L, 0], [bx, by], [bx - tan * (H - by), H]]
  const outerX = (y: number) => (y >= yEdge ? 0 : Math.max(0, bx - tan * (y - by)))

  // Dividers: Fight is narrow at the panel and widens toward the bottom of the page
  const tanD = Math.tan(Math.min(lean, DIVIDER_LEAN))
  const x1t = W / 2 - panelW * FIGHT_HALF
  const x1b = Math.max(x1t - H * tanD, outer[outer.length - 1][0] + 24)
  const slope = (x1t - x1b) / H
  const divX = (y: number) => x1t - slope * y

  const left: Pt[] = [...outer, [x1b, H], [x1t, 0]]
  const center: Pt[] = [[x1t, 0], [W - x1t, 0], [W - x1b, H], [x1b, H]]
  const right: Pt[] = left.map(m)

  const overshoot = 24
  const dividerL = `M${x1t.toFixed(1)},0 L${(x1b - slope * overshoot).toFixed(1)},${H + overshoot}`
  const dividerR = `M${(W - x1t).toFixed(1)},0 L${(W - x1b + slope * overshoot).toFixed(1)},${H + overshoot}`

  // Native hit areas can't be slanted, so they split at the dividers' middle. The web
  // clips each hit area to its exact shape.
  const xm = divX(H / 2)

  return {
    shapes: { challenges: left, fight: center, rewards: right } as Record<Key, Pt[]>,
    dividers: [dividerL, dividerR],
    labelX: {
      challenges: (y: number) => (outerX(y) + divX(y)) / 2,
      fight: () => W / 2,
      rewards: (y: number) => W - (outerX(y) + divX(y)) / 2,
    },
    web: { challenges: boxOf(left, H), fight: boxOf(center, H), rewards: boxOf(right, H) },
    native: {
      challenges: { left: 0, width: xm },
      fight: { left: xm, width: W - 2 * xm },
      rewards: { left: W - xm, width: xm },
    },
  }
}

export function DeckNav({ roomId }: { roomId: string }) {
  const router = useRouter()
  const pathname = usePathname()
  const insets = useSafeAreaInsets()
  const { secondary } = useAppearance()
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [hover, setHover] = useState<Key | null>(null)
  const [pressed, setPressed] = useState<Key | null>(null)

  const onLayout = (e: LayoutChangeEvent) => {
    const w = Math.round(e.nativeEvent.layout.width)
    const h = Math.round(e.nativeEvent.layout.height)
    setSize((s) => (s.w === w && s.h === h ? s : { w, h }))
  }

  const g = useMemo(
    () => (size.w > 0 && size.h > 0 ? buildShapes(size.w, size.h) : null),
    [size.w, size.h]
  )

  const base = `/room/${roomId}`
  const items: { key: Key; label: string; href: string; active: boolean }[] = [
    { key: 'challenges', label: 'Challenges', href: `${base}/challenges`, active: pathname.startsWith(`${base}/challenges`) },
    { key: 'fight', label: 'Fight', href: base, active: pathname === base || pathname === `${base}/` },
    { key: 'rewards', label: 'Rewards', href: `${base}/rewards`, active: pathname.startsWith(`${base}/rewards`) },
  ]

  const isWeb = Platform.OS === 'web'
  const labelH = Math.max(0, size.h - insets.bottom)
  const labelY = labelH / 2

  return (
    <View style={styles.root} onLayout={onLayout}>
      {g ? (
        <>
          {/* Fills and dividers */}
          <View style={styles.layer} pointerEvents="none">
            <Svg width={size.w} height={size.h}>
              <Defs>
                {items.map((item) => {
                  const kind = item.key === 'fight' ? LEVELS.fight : LEVELS.side
                  const lit = hover === item.key || pressed === item.key
                  const [a0, a1] = lit ? kind.lit : item.active ? kind.on : kind.idle
                  return (
                    <LinearGradient
                      key={item.key}
                      id={`deck-${item.key}`}
                      gradientUnits="userSpaceOnUse"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2={size.h}
                    >
                      <Stop offset="0" stopColor={secondary} stopOpacity={a0} />
                      <Stop offset="1" stopColor={secondary} stopOpacity={a1} />
                    </LinearGradient>
                  )
                })}
              </Defs>
              {items.map((item) => (
                <Polygon key={item.key} points={pts(g.shapes[item.key])} fill={`url(#deck-${item.key})`} />
              ))}
              {g.dividers.map((d, i) => (
                <g key={i}>
                  {GLOW_PASSES.map((pass) => (
                    <Path
                      key={pass.width}
                      d={d}
                      fill="none"
                      stroke={withAlpha(secondary, pass.alpha)}
                      strokeWidth={pass.width}
                      strokeLinecap="round"
                    />
                  ))}
                  <Path d={d} fill="none" stroke={secondary} strokeWidth={lineWidth} strokeLinecap="round" />
                </g>
              ))}
            </Svg>
          </View>

          {/* Labels */}
          {items.map((item) => {
            const big = item.key === 'fight'
            const cx = g.labelX[item.key](labelY)
            const width = big ? 180 : Math.max(60, Math.min(120, cx * 2 - 6))
            return (
              <View
                key={item.key}
                pointerEvents="none"
                style={[styles.label, { left: cx - width / 2, width, height: labelH }]}
              >
                <Text
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  style={[
                    big ? styles.bigText : styles.text,
                    big && { textShadowColor: secondary },
                  ]}
                >
                  {item.label}
                </Text>
                {item.active ? (
                  <View style={[styles.bar, { backgroundColor: secondary }, glow(secondary, 'soft')]} />
                ) : null}
              </View>
            )
          })}

          {/* Touch and hover areas. They draw nothing. */}
          {items.map((item) => {
            const web = g.web[item.key]
            const nat = g.native[item.key]
            const style = isWeb
              ? ({
                  position: 'absolute',
                  top: 0,
                  left: web.left,
                  width: web.width,
                  height: web.height,
                  clipPath: web.clip,
                  cursor: 'pointer',
                } as object)
              : { position: 'absolute' as const, top: 0, left: nat.left, width: nat.width, height: size.h }
            return (
              <Pressable
                key={item.key}
                accessibilityRole="button"
                accessibilityLabel={item.label}
                accessibilityState={{ selected: item.active }}
                onHoverIn={() => setHover(item.key)}
                onHoverOut={() => setHover((h) => (h === item.key ? null : h))}
                onPressIn={() => setPressed(item.key)}
                onPressOut={() => setPressed((p) => (p === item.key ? null : p))}
                onPress={() => {
                  if (!item.active) router.replace(item.href as Href)
                }}
                style={style}
              />
            )
          })}
        </>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  layer: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  label: {
    position: 'absolute',
    top: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { ...typeface.body, fontSize: 17, color: palette.text, textAlign: 'center' },
  bigText: {
    ...typeface.heading,
    fontSize: 28,
    letterSpacing: 1,
    color: palette.text,
    textAlign: 'center',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 12,
  },
  bar: { width: 26, height: 2, marginTop: 6, borderRadius: 1 },
})