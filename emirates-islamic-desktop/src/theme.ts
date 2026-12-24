import type { CSSProperties } from 'react'
import { themeVariables, type Brand } from '../../dashboards/src/design/theme'
import extra from './desktop-tokens.json'

export type { Brand }

/** Opens as Emirates Islamic. Add ?brand=enbd to check the same page in the other mode. */
export const brand: Brand = new URLSearchParams(window.location.search).get('brand') === 'enbd' ? 'enbd' : 'ei'

/** Shared tokens plus the few this page adds. Set once, on the top element. */
export function pageVariables() {
  const vars: Record<string, string> = {}
  for (const [name, values] of Object.entries(extra)) vars[`--${name.replaceAll('/', '-')}`] = values[brand === 'enbd' ? 0 : 1]
  return { ...themeVariables(brand), ...vars } as CSSProperties
}
