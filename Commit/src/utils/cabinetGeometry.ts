// Pure geometry for the arcade-cabinet frame. No React or React Native imports, so it
// can be reasoned about (and tested) on its own.
//
// Layout, top to bottom, inside the safe areas:
//   marquee zone  ->  center panel (rounded rectangle)  ->  deck zone
//
// The only drawn lines are the panel's outline and four "legs" that continue its
// sides past the corners and run off the screen. Everything outside the panel is just
// the page background: the marquee and deck are areas, not filled shapes.
//
// Each leg leaves the panel's side tangentially, exactly where the corner's arc begins,
// and bends out by (180 - joinAngle) degrees over a short curve. The corner arc and the
// leg both start from that same point going the same way, so they read as one shape
// (like a rail switch) instead of a line stuck onto a curve.

export type CabinetGeometry = {
  panel: { x: number; y: number; w: number; h: number; r: number }
  linePath: string // panel outline plus the four legs, as ONE path so every line matches
  marqueeZone: { top: number; bottom: number } // where marquee content can sit
  deckZone: { top: number; bottom: number } // where deck content can sit
}

type Input = {
  width: number
  height: number
  insetTop: number // safe area plus gutter above the marquee content
  insetBottom: number // safe area plus gutter below the deck content
  panelWidthRatio: number
  marqueeShare: number
  panelShare: number
  deckShare: number
  minMarquee: number // the marquee zone never gets shorter than this
  minDeck: number // the deck zone never gets shorter than this
  radius: number
  joinAngle: number // degrees between a panel side and the leg continuing from it
}

type Point = [number, number]

// How far past the screen edge the legs are drawn, so the stroke caps are never visible
const OVERSHOOT = 24
// Length of the curve where a leg bends away from the panel side
export const BEND = 8

export function legLean(joinAngle: number): number {
  const join = Math.min(180, Math.max(130, joinAngle))
  return ((180 - join) * Math.PI) / 180
}

const n = (v: number) => v.toFixed(2)
const pt = ([x, y]: Point) => `${n(x)},${n(y)}`

export function cabinetGeometry(i: Input): CabinetGeometry {
  const innerH = Math.max(0, i.height - i.insetTop - i.insetBottom)
  const total = i.marqueeShare + i.panelShare + i.deckShare

  // Zones follow the shares, but never drop below a usable minimum (short screens,
  // landscape). The panel takes whatever is left.
  const marqueeH = Math.max(i.minMarquee, (innerH * i.marqueeShare) / total)
  const deckH = Math.max(i.minDeck, (innerH * i.deckShare) / total)
  const panelH = Math.max(0, innerH - marqueeH - deckH)

  const top = i.insetTop + marqueeH
  const bottom = top + panelH

  const panelW = i.width * i.panelWidthRatio
  const left = (i.width - panelW) / 2
  const right = left + panelW
  const r = Math.max(0, Math.min(i.radius, panelW / 2, panelH / 2))

  // 180 would be a straight vertical leg, 130 (the clamp below) is the most lean allowed
  const lean = legLean(i.joinAngle)
  const sin = Math.sin(lean)
  const cos = Math.cos(lean)

  // A leg: starts at `s` (where the corner arc begins on the panel side), keeps going
  // straight for BEND, bends by `lean` over a quadratic curve, then runs straight to
  // beyond the screen edge. `vy` is -1 going up, +1 going down; `hx` is -1 leaning
  // left, +1 leaning right.
  const leg = (s: Point, hx: -1 | 1, vy: -1 | 1): string => {
    const p1: Point = [s[0], s[1] + vy * BEND]
    const p2: Point = [p1[0] + hx * sin * BEND, p1[1] + vy * cos * BEND]
    const targetY = vy < 0 ? -OVERSHOOT : i.height + OVERSHOOT
    const t = Math.max(0, Math.abs(targetY - p2[1]) / cos)
    const end: Point = [p2[0] + hx * sin * t, targetY]
    return `M${pt(s)} Q${pt(p1)} ${pt(p2)} L${pt(end)}`
  }

  const outline =
    `M${n(left + r)},${n(top)} H${n(right - r)} ` +
    `A${n(r)},${n(r)} 0 0 1 ${n(right)},${n(top + r)} V${n(bottom - r)} ` +
    `A${n(r)},${n(r)} 0 0 1 ${n(right - r)},${n(bottom)} H${n(left + r)} ` +
    `A${n(r)},${n(r)} 0 0 1 ${n(left)},${n(bottom - r)} V${n(top + r)} ` +
    `A${n(r)},${n(r)} 0 0 1 ${n(left + r)},${n(top)} Z`

  const legs = [
    leg([left, top + r], -1, -1),
    leg([right, top + r], 1, -1),
    leg([left, bottom - r], -1, 1),
    leg([right, bottom - r], 1, 1),
  ].join(' ')

  return {
    panel: { x: left, y: top, w: panelW, h: panelH, r },
    linePath: `${outline} ${legs}`,
    marqueeZone: { top: i.insetTop, bottom: top },
    deckZone: { top: bottom, bottom: i.height - i.insetBottom },
  }
}