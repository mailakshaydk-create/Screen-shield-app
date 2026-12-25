type Rgb = [number, number, number]

const parse = (hex: string): Rgb => [
  Number.parseInt(hex.slice(1, 3), 16),
  Number.parseInt(hex.slice(3, 5), 16),
  Number.parseInt(hex.slice(5, 7), 16)
]

/** Blander to #rrggbb-farver. Resultatet er altid fuldt dækkende. */
export function mixHex(from: string, to: string, amount: number): string {
  const a = parse(from)
  const b = parse(to)
  const t = Math.min(Math.max(amount, 0), 1)
  return `#${a
    .map((channel, i) =>
      Math.round(channel + ((b[i] ?? channel) - channel) * t)
        .toString(16)
        .padStart(2, '0')
    )
    .join('')}`
}

/** WCAG relativ luminans, 0-1. */
export function luminance(hex: string): number {
  const [r, g, b] = parse(hex).map((channel) => {
    const c = channel / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }) as Rgb
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export const isHexColor = (value: unknown): value is string =>
  typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value)
