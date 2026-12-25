import type { Appearance, Plan, ShieldStyle } from './types'

export const SHIELD_STYLES: readonly ShieldStyle[] = ['solid', 'native', 'pattern']
/** Frostet og helt dækkende. Bruges også, når en anden stil ikke er tilladt eller mulig. */
export const STANDARD_STYLE: ShieldStyle = 'solid'

/** Enhedsgrænsen håndhæves af betalingsudbyderen. Den skal sættes til samme tal på licensnøglerne. */
export const PRO_DEVICE_LIMIT = 3

/** USD. Selve betalingen sker hos udbyderen, så priserne skal rettes begge steder. */
export const PRICES_USD = { monthly: 4.99, yearly: 30, lifetime: 60 } as const

interface PlanRules {
  maxShields: number
  styles: readonly ShieldStyle[]
  customLabel: boolean
  profiles: boolean
}

/** Det eneste sted, hvor forskellen på Free og Pro er defineret. */
export const PLAN_RULES: Record<Plan, PlanRules> = {
  free: { maxShields: 1, styles: [STANDARD_STYLE], customLabel: false, profiles: false },
  pro: {
    maxShields: Number.POSITIVE_INFINITY,
    styles: SHIELD_STYLES,
    customLabel: true,
    profiles: true
  }
}

/**
 * Det udseende, planen giver adgang til. Gemte Pro-valg ændres ikke, så de er der igen,
 * hvis licensen fornyes.
 */
export function appearanceForPlan(appearance: Appearance, plan: Plan): Appearance {
  const rules = PLAN_RULES[plan]
  return {
    ...appearance,
    style: rules.styles.includes(appearance.style) ? appearance.style : STANDARD_STYLE,
    customLabel: rules.customLabel ? appearance.customLabel : ''
  }
}

/** Fjerner de ændringer, planen ikke giver adgang til. */
export function allowedPatch(patch: Partial<Appearance>, plan: Plan): Partial<Appearance> {
  const rules = PLAN_RULES[plan]
  const allowed = { ...patch }
  if (allowed.style && !rules.styles.includes(allowed.style)) delete allowed.style
  if (!rules.customLabel) delete allowed.customLabel
  return allowed
}
