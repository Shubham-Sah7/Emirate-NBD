import type { CSSProperties } from 'react'
import tokens from './tokens.json'

export type Brand = 'enbd' | 'ei'
export type Lang = 'en' | 'ar'

const brandIndex = (brand: Brand) => (brand === 'enbd' ? 0 : 1)
const cssName = (name: string) => `--${name.replaceAll('/', '-').replaceAll(' ', '-').toLowerCase()}`

/**
 * Resolves the Brand and Language collections into CSS variables.
 * Set once on the top element, like two Figma modes on one parent frame.
 */
export function themeVariables(brand: Brand, lang: Lang) {
  const b = brandIndex(brand)
  const brandTokens = tokens.brand as Record<string, (string | number)[]>
  const languageTokens = tokens.language as Record<string, (string | number)[]>
  const language = (name: string) => {
    const value = languageTokens[name][lang === 'en' ? 0 : 1]
    const alias = typeof value === 'string' && value.match(/^\{brand\.(.+)\}$/)
    return alias ? brandTokens[alias[1]][b] : value
  }

  const vars: Record<string, string> = {}
  for (const [name, values] of Object.entries(brandTokens)) {
    const isLength = name.startsWith('shape/') || name.startsWith('layout/')
    vars[cssName(name)] = isLength ? `${values[b]}px` : String(values[b])
  }
  for (const [name, value] of Object.entries(tokens.spacing)) vars[`--spacing-${name}`] = `${value}px`
  for (const [name, value] of Object.entries(tokens.radius)) {
    vars[`--radius-${name}`] = typeof value === 'number' ? `${value}px` : `var(${cssName(value)})`
  }

  const figures = `'${language('font/figures')}', '${language('font/text')}', sans-serif`
  vars['--font-text'] = `'${language('font/text')}', '${brandTokens['font/english'][b]}', sans-serif`
  vars['--font-figures'] = `Dirham, ${figures}`
  vars['--font-weight-strong'] = String(language('font/weight-strong'))
  vars['--display-tracking'] = String(language('type/display-tracking'))
  vars['--icon-direction'] = String(language('icon/direction-scale'))

  const sizeStep = Number(language('type/size-step'))
  const lineStep = Number(language('type/line-step'))
  for (const [name, [size, line, role]] of Object.entries(tokens.typography)) {
    const weight = role === 'regular' ? 400 : role === 'medium' ? 500 : role === 'display' ? 'var(--font-weight-display)' : 'var(--font-weight-strong)'
    // The balance is figures only, so it keeps the same size in both languages.
    const isFigure = role === 'display'
    const px = Number(size) + (isFigure ? 0 : sizeStep)
    const lh = Number(line) + (isFigure ? 0 : lineStep)
    vars[`--type${cssName(name).slice(1)}`] = `${weight} ${px}px/${lh}px var(${isFigure ? '--font-figures' : '--font-text'})`
  }
  return vars as CSSProperties
}
