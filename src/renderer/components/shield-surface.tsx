import type { CSSProperties } from 'react'
import { luminance, mixHex } from '@shared/color'
import type { ShieldStyle } from '@shared/types'

const FROST = '#e6ecee'

export interface ShieldLook {
  style: ShieldStyle
  tintColor: string
  tintStrength: number
  label: string | null
}

/**
 * Solid og mønster bygges kun af #rrggbb-farver uden alfa, uden runde hjørner og uden
 * overgange. Hver pixel i boksen dækker derfor fuldt ud fra første frame.
 */
export function shieldBackground(look: ShieldLook): CSSProperties {
  const base = mixHex(FROST, look.tintColor, look.tintStrength / 100)
  const light = mixHex(base, '#ffffff', 0.16)
  const dark = mixHex(base, '#000000', 0.1)
  if (look.style === 'pattern') {
    const stripe = mixHex(base, luminance(base) > 0.4 ? '#000000' : '#ffffff', 0.18)
    return {
      backgroundColor: base,
      backgroundImage: `repeating-linear-gradient(135deg, ${base} 0 14px, ${stripe} 14px 28px)`
    }
  }
  return {
    backgroundColor: base,
    backgroundImage: `linear-gradient(160deg, ${light}, ${base} 45%, ${dark})`
  }
}

export function ShieldSurface({ look }: { look: ShieldLook }) {
  if (look.style === 'native') {
    // Selve sløringen er et OS-vindue under dette. Her tegnes kun kant og mærkat.
    return (
      <div className="absolute inset-0 flex items-center justify-center overflow-hidden border border-white/40">
        {look.label && (
          <span className="max-w-[90%] truncate rounded bg-black/70 px-2 py-0.5 text-xs text-white">
            {look.label}
          </span>
        )}
      </div>
    )
  }
  const background = shieldBackground(look)
  const color = String(background.backgroundColor)
  return (
    <div
      className="absolute inset-0 flex items-center justify-center overflow-hidden"
      style={background}
    >
      {look.label && (
        <span
          className="max-w-[90%] truncate px-2 py-0.5 text-xs font-medium"
          style={{ backgroundColor: color, color: luminance(color) > 0.18 ? '#16262c' : '#ffffff' }}
        >
          {look.label}
        </span>
      )}
    </div>
  )
}
