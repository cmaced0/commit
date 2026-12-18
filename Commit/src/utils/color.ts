// "#RRGGBB" -> [r, g, b], or null if it isn't a 6-digit hex color
function parse(hex: string): [number, number, number] | null {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex)
  if (!m) return null
  const n = parseInt(m[1], 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

// Blends `tint` into `base` and returns an OPAQUE hex color. `amount` is 0 (all base)
// to 1 (all tint). Use this instead of a see-through color when the surface also has
// a glow: Android only draws a glow on an opaque background.
export function mix(base: string, tint: string, amount: number): string {
  const a = parse(base)
  const b = parse(tint)
  if (!a || !b) return base
  const t = Math.min(1, Math.max(0, amount))
  const out = a.map((v, i) => Math.round(v + (b[i] - v) * t))
  return '#' + out.map((v) => v.toString(16).padStart(2, '0')).join('')
}

// WCAG relative luminance, 0 (black) to 1 (white)
function channel(v: number): number {
  const c = v / 255
  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
}

export function luminance(hex: string): number {
  const p = parse(hex)
  if (!p) return 0
  return 0.2126 * channel(p[0]) + 0.7152 * channel(p[1]) + 0.0722 * channel(p[2])
}

// WCAG contrast ratio, 1 (identical) to 21 (black on white)
export function contrast(a: string, b: string): number {
  const la = luminance(a)
  const lb = luminance(b)
  const [hi, lo] = la > lb ? [la, lb] : [lb, la]
  return (hi + 0.05) / (lo + 0.05)
}

// Returns `color` unchanged when it already reads well on `bg`, otherwise the closest
// lighter version that does (default: WCAG AA for normal text, 4.5). Use it for any
// TEXT drawn in a palette color. Outlines and glows can stay the pure neon.
// It only ever lightens, so `bg` must be a dark surface (every surface in this app is).
export function readable(color: string, bg: string, min = 4.5): string {
  if (!parse(color) || !parse(bg)) return color
  let out = color
  for (let i = 1; i <= 20 && contrast(out, bg) < min; i++) {
    out = mix(color, '#FFFFFF', i * 0.05)
  }
  return out
}
