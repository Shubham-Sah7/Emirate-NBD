import type { CSSProperties } from 'react'
import type { Lang } from '../data'
import tokens from './tokens.json'

export type Brand = 'enbd' | 'ei'
type BrandToken = keyof typeof tokens.brand

const index = (brand: Brand) => (brand === 'enbd' ? 0 : 1)

/** Reads one value from the Brand collection. */
export function brandValue(name: BrandToken, brand: Brand) {
  return tokens.brand[name][index(brand)]
}

/**
 * Generates CSS variables from Brand + Language modes across all 6 token collections.
 * Official ENBD: Plus Jakarta Sans (EN, fallback Roboto) · Tajawal (AR, fallback Myriad).
 * Live EI: Poppins (EN) · Almarai (AR).
 */
export function themeVariables(brand: Brand, lang: Lang = 'en') {
  const vars: Record<string, string> = {}
  const cssName = (name: string) => `--${name.replaceAll('/', '-').replaceAll(' ', '-').toLowerCase()}`

  for (const [name, values] of Object.entries(tokens.brand)) {
    const value = values[index(brand)]
    const isLength = name.startsWith('shape/') || name.startsWith('layout/')
    vars[cssName(name)] = isLength ? `${value}px` : String(value)
  }
  for (const [name, value] of Object.entries(tokens.spacing)) vars[`--spacing-${name}`] = `${value}px`
  for (const [name, value] of Object.entries(tokens.radius)) {
    vars[`--radius-${name}`] = typeof value === 'number' ? `${value}px` : `var(${cssName(value)})`
  }

  for (const [name, spec] of Object.entries(tokens.elevation)) {
    vars[`--elevation-${name}`] =
      spec.blur === 0 ? 'none' : `0 ${spec.y}px ${spec.blur}px ${spec.spread}px rgb(10 20 40 / ${spec.opacity})`
  }
  for (const [name, px] of Object.entries(tokens.layout)) {
    vars[`--layout-${name.replaceAll('/', '-')}`] = name.endsWith('/columns') ? String(px) : `${px}px`
  }

  const lineBonus = lang === 'ar' ? 4 : 0
  const emitType = (entries: Record<string, (string | number)[]>) => {
    for (const [name, [size, line, role]] of Object.entries(entries)) {
      const weight =
        role === 'regular' ? 400 : role === 'medium' ? 500 : `var(--font-weight-${role})`
      vars[`--type-${name.replaceAll('/', '-').replaceAll(' ', '-').toLowerCase()}`] =
        `${weight} ${size}px/${Number(line) + lineBonus}px var(--font-family)`
    }
  }
  emitType(tokens.typography)
  emitType(tokens.textStyles)

  if (lang === 'ar') {
    const arabic = brandValue('font/arabic', brand)
    vars['--font-family'] =
      arabic === 'Tajawal'
        ? "'Tajawal', 'Myriad Pro', 'Myriad', sans-serif"
        : "'Almarai', 'Tajawal', sans-serif"
  } else {
    const english = brandValue('font/english', brand)
    vars['--font-family'] =
      english === 'Plus Jakarta Sans'
        ? "'Plus Jakarta Sans Variable', 'Plus Jakarta Sans', 'Roboto', sans-serif"
        : "'Poppins', 'Roboto', sans-serif"
  }

  return vars as CSSProperties
}
