import { isValidAccelerator } from '@shared/accelerator'
import { isHexColor } from '@shared/color'
import { MAX_LABEL_LENGTH } from '@shared/constants'
import { isRect } from '@shared/geometry'
import { SHIELD_STYLES } from '@shared/plans'
import type { Appearance, Rect } from '@shared/types'

/** Langt over enhver skærmopsætning. Et træk kan godt slutte lidt uden for skærmen. */
const MAX_COORDINATE = 100_000
export const MAX_LICENSE_KEY_LENGTH = 256

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/

export const isBoolean = (value: unknown): value is boolean => typeof value === 'boolean'

export const isShieldId = (value: unknown): value is string =>
  typeof value === 'string' && UUID.test(value)

export const isShieldRect = (value: unknown): value is Rect =>
  isRect(value) &&
  Math.abs(value.x) <= MAX_COORDINATE &&
  Math.abs(value.y) <= MAX_COORDINATE &&
  value.width >= 0 &&
  value.width <= MAX_COORDINATE &&
  value.height >= 0 &&
  value.height <= MAX_COORDINATE

/** Længde og tegn kontrolleres i ProfileStore. Her stoppes kun urimeligt store tekster. */
export const isProfileName = (value: unknown): value is string =>
  typeof value === 'string' && value.length <= 1000

export const isHotkey = (value: unknown): value is string =>
  typeof value === 'string' && value.length <= 64 && isValidAccelerator(value)

export const isLicenseKey = (value: unknown): value is string =>
  typeof value === 'string' && value.length <= MAX_LICENSE_KEY_LENGTH

const APPEARANCE: { [K in keyof Appearance]: (value: unknown) => boolean } = {
  style: (value) => (SHIELD_STYLES as readonly unknown[]).includes(value),
  tintColor: isHexColor,
  tintStrength: (value) => typeof value === 'number' && value >= 0 && value <= 100,
  showLabel: isBoolean,
  customLabel: (value) => typeof value === 'string' && value.length <= MAX_LABEL_LENGTH
}

/** Kun kendte felter med gyldige værdier. Ét forkert felt afviser hele ændringen. */
export function isAppearancePatch(value: unknown): value is Partial<Appearance> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false
  return Object.entries(value).every(
    ([key, field]) => Object.hasOwn(APPEARANCE, key) && APPEARANCE[key as keyof Appearance](field)
  )
}
