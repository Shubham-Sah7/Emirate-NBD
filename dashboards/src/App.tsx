import { useEffect, useState } from 'react'
import { DashboardStateProvider, type DataState } from './DashboardStateContext'
import { BoldDesktop, BoldMobile } from './Bold'
import type { Lang } from './data'
import Desktop from './Desktop'
import { themeVariables, type Brand } from './design/theme'
import Mobile from './Mobile'
import {
  AllFourOverview,
  BrandGuideView,
  ComponentsLibraryView,
  FoundationsView,
  InteractionStatesView,
  PatternsView,
  UxRationaleView,
  type DesignOption,
  type ScreenKey,
} from './StudioViews'

type View = 'ios' | 'full' | 'desktop'
type Section = 'dashboards' | 'brand' | 'tokens' | 'components' | 'states' | 'patterns' | 'rationale'

const params = new URLSearchParams(window.location.search)
const showToolbar = params.get('toolbar') !== 'off'

// iPhone 16 Pro: 402 x 874 screen plus the bezel on each side.
const PHONE = { width: 426, height: 898 }

function useScreenScale() {
  const getScale = () => ({
    phone: Math.min(1, (window.innerHeight - 64 - 48) / PHONE.height, (window.innerWidth - 32) / PHONE.width),
    desktopPair: Math.min(1, (document.documentElement.clientWidth - 48) / 2 / 1440),
  })
  const [scale, setScale] = useState(getScale)
  useEffect(() => {
    const onResize = () => setScale(getScale())
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])
  return scale
}

/* Used by the section tabs, which are commented out in the toolbar below.
const SECTIONS: { id: Section; label: string }[] = [
  { id: 'dashboards', label: 'Dashboards' },
  { id: 'brand', label: 'Brand Guide' },
  { id: 'tokens', label: 'Foundations' },
  { id: 'components', label: 'Components' },
  { id: 'states', label: 'States' },
  { id: 'patterns', label: 'RTL & Grid' },
  { id: 'rationale', label: 'System Docs' },
]
*/

const OPTIONS: { id: DesignOption; label: string }[] = [
  { id: 'original', label: 'Original' },
  { id: 'bold', label: 'Bold' },
  // Hidden for now. Uncomment to bring the button back.
  // { id: 'compare', label: 'Side by side' },
]

const FOUR_SCREENS: { key: ScreenKey; label: string; brand: Brand; mode: 'mobile' | 'desktop' }[] = [
  { key: 'enbd-ios', label: 'ENBD · Mobile', brand: 'enbd', mode: 'mobile' },
  { key: 'ei-ios', label: 'EI · Mobile', brand: 'ei', mode: 'mobile' },
  { key: 'enbd-desktop', label: 'ENBD · Desktop', brand: 'enbd', mode: 'desktop' },
  { key: 'ei-desktop', label: 'EI · Desktop', brand: 'ei', mode: 'desktop' },
]

export default function App() {
  const initialSection = (['dashboards', 'brand', 'tokens', 'components', 'states', 'patterns', 'rationale'] as const).find(
    (s) => s === params.get('section'),
  )
  const [section, setSection] = useState<Section>(initialSection ?? 'dashboards')
  const [brand, setBrand] = useState<Brand>(params.get('brand') === 'ei' ? 'ei' : 'enbd')
  const [view, setView] = useState<View>((['full', 'desktop'] as const).find((v) => v === params.get('view')) ?? 'ios')
  const [overviewAll, setOverviewAll] = useState(params.get('grid') === 'all')
  const [mobileFraming, setMobileFraming] = useState<'ios' | 'full'>(view === 'full' ? 'full' : 'ios')
  const [hidden, setHidden] = useState(false)
  const [lang, setLang] = useState<Lang>(params.get('lang') === 'ar' ? 'ar' : 'en')
  const [dataState, setDataState] = useState<DataState>('ready')
  const [option, setOption] = useState<DesignOption>(
    (['bold', 'compare'] as const).find((o) => o === params.get('option')) ?? 'original',
  )
  const scale = useScreenScale()

  const activeScreenKey: ScreenKey =
    view === 'desktop'
      ? brand === 'enbd'
        ? 'enbd-desktop'
        : 'ei-desktop'
      : brand === 'enbd'
        ? 'enbd-ios'
        : 'ei-ios'

  const selectScreen = (key: ScreenKey) => {
    setSection('dashboards')
    setOverviewAll(false)
    if (key === 'enbd-ios') {
      setBrand('enbd')
      setView(mobileFraming)
    } else if (key === 'ei-ios') {
      setBrand('ei')
      setView(mobileFraming)
    } else if (key === 'enbd-desktop') {
      setBrand('enbd')
      setView('desktop')
    } else {
      setBrand('ei')
      setView('desktop')
    }
  }

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable)) {
        return
      }
      if (e.key === '1') selectScreen('enbd-ios')
      else if (e.key === '2') selectScreen('ei-ios')
      else if (e.key === '3') selectScreen('enbd-desktop')
      else if (e.key === '4') selectScreen('ei-desktop')
      else if (e.key === '0' || e.key === '5') {
        setSection('dashboards')
        setOverviewAll(true)
      } else if (e.key.toLowerCase() === 'b') {
        setBrand((prev) => (prev === 'enbd' ? 'ei' : 'enbd'))
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  })

  useEffect(() => {
    document.documentElement.lang = lang
    const iconSvg = brand === 'ei' ? '/favicon-ei.svg?v=3' : '/favicon.svg?v=3'
    const iconPng = brand === 'ei' ? '/favicon-ei.png?v=3' : '/favicon-enbd.png?v=3'
    document.querySelector<HTMLLinkElement>('link[rel="icon"]')?.setAttribute('href', iconSvg)
    document.querySelector<HTMLLinkElement>('link[rel="alternate icon"]')?.setAttribute('href', iconPng)
    const next = new URLSearchParams(window.location.search)
    next.set('section', section)
    next.set('brand', brand)
    next.set('view', view)
    next.set('lang', lang)
    next.set('option', option)
    if (overviewAll) next.set('grid', 'all')
    else next.delete('grid')
    window.history.replaceState(null, '', `?${next}`)
  }, [section, brand, view, overviewAll, lang, option])

  const renderScreen = (bold: boolean) => (
    <div
      className={`theme view-${view}`}
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      style={{
        ...themeVariables(brand, lang),
        ...(option === 'compare' && view === 'desktop' ? { zoom: scale.desktopPair } : {}),
      }}
    >
      {view === 'desktop' && (bold ? <BoldDesktop /> : <Desktop />)}
      {view === 'full' && (bold ? <BoldMobile /> : <Mobile />)}
      {view === 'ios' && (
        <div className="phone" style={{ zoom: scale.phone }}>
          <i className="side action" />
          <i className="side volume-up" />
          <i className="side volume-down" />
          <i className="side power" />
          <div className="phone-screen">
            {bold ? <BoldMobile /> : <Mobile />}
            <i className="island" />
          </div>
        </div>
      )}
    </div>
  )

  return (
    <DashboardStateProvider
      brand={brand}
      hidden={hidden}
      toggleHidden={() => setHidden(!hidden)}
      lang={lang}
      dataState={dataState}
    >
      {showToolbar && (
        <header className="studio-toolbar">
          {/* Section tabs hidden for now. Uncomment this and SECTIONS above to bring them back.
          <nav className="studio-tabs" aria-label="Workspace sections">
            {SECTIONS.map((s) => (
              <button
                key={s.id}
                type="button"
                aria-current={section === s.id ? 'page' : undefined}
                className={section === s.id ? 'is-active' : ''}
                onClick={() => setSection(s.id)}
              >
                {s.label}
              </button>
            ))}
          </nav>
          */}

          <div className="studio-controls">
            {section === 'dashboards' ? (
              <>
                <div className="toggle" role="group" aria-label="Design option">
                  {OPTIONS.map((o) => (
                    <button key={o.id} type="button" aria-pressed={option === o.id} onClick={() => setOption(o.id)}>
                      {o.label}
                    </button>
                  ))}
                </div>

                <div className="toggle" role="group" aria-label="4 Screens Switcher">
                  {FOUR_SCREENS.map((item, idx) => (
                    <button
                      key={item.key}
                      type="button"
                      aria-pressed={!overviewAll && activeScreenKey === item.key}
                      onClick={() => selectScreen(item.key)}
                      title={`Shortcut: ${idx + 1}`}
                    >
                      {item.label}
                    </button>
                  ))}
                  <button
                    type="button"
                    aria-pressed={overviewAll}
                    onClick={() => setOverviewAll(true)}
                    title="Shortcut: 0"
                  >
                    All 4
                  </button>
                </div>

                {!overviewAll && view !== 'desktop' && (
                  <div className="toggle" role="group" aria-label="Mobile framing">
                    <button
                      type="button"
                      aria-pressed={view === 'ios'}
                      onClick={() => {
                        setMobileFraming('ios')
                        setView('ios')
                      }}
                    >
                      iOS Frame
                    </button>
                    <button
                      type="button"
                      aria-pressed={view === 'full'}
                      onClick={() => {
                        setMobileFraming('full')
                        setView('full')
                      }}
                    >
                      Full Scroll
                    </button>
                  </div>
                )}

                <div className="toggle" role="group" aria-label="Language direction">
                  <button type="button" aria-pressed={lang === 'en'} onClick={() => setLang('en')}>
                    EN
                  </button>
                  <button type="button" aria-pressed={lang === 'ar'} onClick={() => setLang('ar')}>
                    AR
                  </button>
                </div>

                <div className="toggle" role="group" aria-label="UI state">
                  {(['ready', 'loading', 'empty'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      aria-pressed={dataState === st}
                      onClick={() => setDataState(st)}
                    >
                      {st[0].toUpperCase() + st.slice(1)}
                    </button>
                  ))}
                </div>

                {/* Hide AED button hidden for now. The eye icon on the balance does the same job.
                <button
                  type="button"
                  className={`studio-privacy-btn ${hidden ? 'is-active' : ''}`}
                  onClick={() => setHidden((prev) => !prev)}
                >
                  {hidden ? 'Show AED' : 'Hide AED'}
                </button>
                */}
              </>
            ) : (
              section !== 'rationale' && (
                <>
                  <div className="toggle" role="group" aria-label="Language direction">
                    <button type="button" aria-pressed={lang === 'en'} onClick={() => setLang('en')}>
                      EN
                    </button>
                    <button type="button" aria-pressed={lang === 'ar'} onClick={() => setLang('ar')}>
                      AR
                    </button>
                  </div>
                  <div className="toggle" role="group" aria-label="Brand mode">
                    <button
                      type="button"
                      aria-pressed={brand === 'enbd'}
                      onClick={() => setBrand('enbd')}
                    >
                      Emirates NBD
                    </button>
                    <button
                      type="button"
                      aria-pressed={brand === 'ei'}
                      onClick={() => setBrand('ei')}
                    >
                      Emirates Islamic
                    </button>
                  </div>
                </>
              )
            )}
          </div>
        </header>
      )}

      {section === 'dashboards' && overviewAll && (
        <AllFourOverview
          option={option}
          hidden={hidden}
          lang={lang}
          onChangeLang={setLang}
          onToggleHidden={() => setHidden((prev) => !prev)}
          onSelectScreen={selectScreen}
        />
      )}

      {section === 'dashboards' && !overviewAll && option !== 'compare' && renderScreen(option === 'bold')}

      {section === 'dashboards' && !overviewAll && option === 'compare' && (
        <div className={`compare${view === 'desktop' ? ' is-desktop' : ''}`}>
          <div>
            <p className="compare-label">Original</p>
            {renderScreen(false)}
          </div>
          <div>
            <p className="compare-label">Bold</p>
            {/* Its own state, so opening a dialog in one option doesn't open it in both. */}
            <DashboardStateProvider
              brand={brand}
              hidden={hidden}
              toggleHidden={() => setHidden(!hidden)}
              lang={lang}
              dataState={dataState}
            >
              {renderScreen(true)}
            </DashboardStateProvider>
          </div>
        </div>
      )}

      {section === 'brand' && (
        <BrandGuideView
          brand={brand}
          onSelectBrand={setBrand}
          onOpenScreen={selectScreen}
        />
      )}

      {section === 'tokens' && <FoundationsView brand={brand} lang={lang} />}

      {section === 'components' && (
        <ComponentsLibraryView
          brand={brand}
          lang={lang}
          hidden={hidden}
          onToggleHidden={() => setHidden((prev) => !prev)}
        />
      )}

      {section === 'states' && (
        <InteractionStatesView
          brand={brand}
          lang={lang}
          hidden={hidden}
          onToggleHidden={() => setHidden((prev) => !prev)}
        />
      )}

      {section === 'patterns' && (
        <PatternsView
          hidden={hidden}
          onToggleHidden={() => setHidden((prev) => !prev)}
          onSelectScreen={selectScreen}
        />
      )}

      {section === 'rationale' && <UxRationaleView />}
    </DashboardStateProvider>
  )
}
