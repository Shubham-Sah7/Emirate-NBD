import { brand } from './theme.ts'

// Each brand has its own icon family: Outlined 300 for Emirates Islamic, Rounded 200 for Emirates NBD.
const files = import.meta.glob<string>('./icons/*/*.svg', { eager: true, query: '?raw', import: 'default' })

export function Icon({ name, size = 24 }: { name: string; size?: number }) {
  return <span className="icon" style={{ width: size, height: size }} aria-hidden="true" dangerouslySetInnerHTML={{ __html: files[`./icons/${brand}/${name}.svg`] }} />
}
