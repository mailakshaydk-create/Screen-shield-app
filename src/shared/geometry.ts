import type { Rect, Size } from './types'

export type Corner = 'nw' | 'ne' | 'sw' | 'se'

interface Point {
  x: number
  y: number
}

const clamp = (value: number, min: number, max: number): number =>
  Math.min(Math.max(value, min), Math.max(min, max))

export function rectFromPoints(a: Point, b: Point): Rect {
  return {
    x: Math.min(a.x, b.x),
    y: Math.min(a.y, b.y),
    width: Math.abs(a.x - b.x),
    height: Math.abs(a.y - b.y)
  }
}

/** Holder rektanglet inden for skærmen og over mindstestørrelsen, afrundet til hele DIP. */
export function clampRect(rect: Rect, bounds: Size, min: Size): Rect {
  const width = Math.round(clamp(rect.width, min.width, bounds.width))
  const height = Math.round(clamp(rect.height, min.height, bounds.height))
  return {
    width,
    height,
    x: Math.round(clamp(rect.x, 0, bounds.width - width)),
    y: Math.round(clamp(rect.y, 0, bounds.height - height))
  }
}

export function moveRect(rect: Rect, dx: number, dy: number, bounds: Size): Rect {
  return {
    ...rect,
    x: Math.round(clamp(rect.x + dx, 0, bounds.width - rect.width)),
    y: Math.round(clamp(rect.y + dy, 0, bounds.height - rect.height))
  }
}

/** Trækker i ét hjørne, mens det modsatte hjørne ligger fast. */
export function resizeRect(
  rect: Rect,
  corner: Corner,
  dx: number,
  dy: number,
  bounds: Size,
  min: Size
): Rect {
  let left = rect.x
  let top = rect.y
  let right = rect.x + rect.width
  let bottom = rect.y + rect.height
  if (corner === 'nw' || corner === 'sw') left = clamp(left + dx, 0, right - min.width)
  else right = clamp(right + dx, left + min.width, bounds.width)
  if (corner === 'nw' || corner === 'ne') top = clamp(top + dy, 0, bottom - min.height)
  else bottom = clamp(bottom + dy, top + min.height, bounds.height)
  left = Math.round(left)
  top = Math.round(top)
  return { x: left, y: top, width: Math.round(right) - left, height: Math.round(bottom) - top }
}

export function isRect(value: unknown): value is Rect {
  if (typeof value !== 'object' || value === null) return false
  const r = value as Record<string, unknown>
  return ['x', 'y', 'width', 'height'].every((key) => Number.isFinite(r[key]))
}
