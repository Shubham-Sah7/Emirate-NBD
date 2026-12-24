import { useEffect, useState } from 'react'
import { Dashboard } from './components'
import Desktop from './Desktop'
import Mobile from './Mobile'
import type { Brand, Lang } from './theme'

type View = 'ios' | 'full' | 'desktop' | 'all'

const params = new URLSearchParams(window.location.search)
const showToolbar = params.get('toolbar') !== 'off'
const pick = <T extends string>(name: string, options: readonly T[]) => options.find((o) => o === params.get(name)) ?? options[0]

const SCREENS: { brand: Brand; view: 'full' | 'desktop'; title: string }[] = [
  { brand: 'enbd', view: 'full', title: 'Emirates NBD, mobile' },
  { brand: 'ei', view: 'full', title: 'Emirates Islamic, mobile' },
  { brand: 'enbd', view: 'desktop', title: 'Emirates NBD, desktop' },
  { brand: 'ei', view: 'desktop', title: 'Emirates Islamic, desktop' },
]

function Toggle<T extends string>({ label, value, options, onChange }: {
  label: string
  value: T
  options: [T, string][]
  onChange: (value: T) => void
}) {
  return (
    <div className="toggle" role="group" aria-label={label}>
      {options.map(([key, text]) => (
        <button key={key} aria-pressed={value === key} onClick={() => onChange(key)}>{text}</button>
      ))}
    </div>
  )
}

export default function App() {
  const [brand, setBrand] = useState<Brand>(pick('brand', ['enbd', 'ei']))
  const [lang, setLang] = useState<Lang>(pick('lang', ['ar', 'en']))
  const [view, setView] = useState<View>(pick('view', ['ios', 'full', 'desktop', 'all']))

  useEffect(() => {
    const iconSvg = brand === 'ei' ? '/favicon-ei.svg?v=3' : '/favicon.svg?v=3'
    const iconPng = brand === 'ei' ? '/favicon-ei.png?v=3' : '/favicon-enbd.png?v=3'
    document.querySelector<HTMLLinkElement>('link[rel="icon"]')?.setAttribute('href', iconSvg)
    document.querySelector<HTMLLinkElement>('link[rel="alternate icon"]')?.setAttribute('href', iconPng)
    const next = new URLSearchParams({ brand, lang, view })
    if (!showToolbar) next.set('toolbar', 'off')
    window.history.replaceState(null, '', `?${next}`)
  }, [brand, lang, view])

  const shared = { lang, onLanguage: () => setLang(lang === 'ar' ? 'en' : 'ar') }

  return (
    <div dir="ltr" lang="en">
      {showToolbar && (
        <div className="toolbar">
          <Toggle label="Brand" value={brand} onChange={setBrand} options={[['enbd', 'Emirates NBD'], ['ei', 'Emirates Islamic']]} />
          <Toggle label="Language" value={lang} onChange={setLang} options={[['ar', 'Arabic'], ['en', 'English']]} />
          <Toggle label="View" value={view} onChange={setView} options={[['ios', 'Mobile'], ['full', 'Mobile, full page'], ['desktop', 'Desktop'], ['all', 'All four']]} />
        </div>
      )}

      {view === 'all' && (
        <div className="overview">
          {SCREENS.map((screen) => (
            <figure key={screen.title} className={`overview-${screen.view}`}>
              <figcaption>{screen.title}</figcaption>
              <Dashboard brand={screen.brand} {...shared}>{screen.view === 'full' ? <Mobile /> : <Desktop />}</Dashboard>
            </figure>
          ))}
        </div>
      )}
      {view === 'desktop' && <Dashboard brand={brand} {...shared}><Desktop /></Dashboard>}
      {view === 'full' && <div className="view-full"><Dashboard brand={brand} {...shared}><Mobile /></Dashboard></div>}
      {view === 'ios' && (
        <div className={showToolbar ? 'view-ios' : 'view-frame'}>
          <div className="phone">
            <div className="phone-screen">
              <Dashboard brand={brand} {...shared}><Mobile /></Dashboard>
              <i className="island" />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
