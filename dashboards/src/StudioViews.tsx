import { BoldDesktop, BoldMobile } from './Bold'
import { useState } from 'react'
import {
  AccountList,
  BalanceOverview,
  CardList,
  Icon,
  Logo,
  NotificationList,
  OfferCard,
  QuickActions,
  SearchField,
  SectionHeader,
  TransactionList,
  WealthServices,
} from './components'
import { DashboardStateProvider } from './DashboardStateContext'
import { ALL_QUICK_ACTIONS, uiText, type Lang } from './data'
import Desktop from './Desktop'
import {
  BankingExtrasShowcase,
  ButtonMatrixShowcase,
  FormsAndFeedbackShowcase,
  NavigationSystemShowcase,
} from './DesignSystemKit'
import {
  ButtonStatesGrid,
  CardStatesGrid,
  FeedbackStatesGrid,
  InputStatesGrid,
  NotificationStatesGrid,
  TransactionStatesGrid,
} from './InteractionStates'
import { themeVariables, type Brand } from './design/theme'
import tokens from './design/tokens.json'
import Mobile from './Mobile'

function luminance(hex: string) {
  const [r, g, b] = hex
    .slice(1)
    .match(/../g)!
    .map((x) => parseInt(x, 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrastRatio(fg: string, bg: string) {
  const l1 = luminance(fg)
  const l2 = luminance(bg)
  return ((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)).toFixed(2)
}

export type ScreenKey = 'enbd-ios' | 'ei-ios' | 'enbd-desktop' | 'ei-desktop'

/* -----------------------------------------------------------
   1. All 4 Screens Overview (Interactive Side-by-Side Matrix)
   ----------------------------------------------------------- */
export type DesignOption = 'original' | 'bold' | 'compare'

export function AllFourOverview({
  option,
  hidden,
  lang,
  onChangeLang,
  onToggleHidden,
  onSelectScreen,
}: {
  option: DesignOption
  hidden: boolean
  lang: Lang
  onChangeLang: (l: Lang) => void
  onToggleHidden: () => void
  onSelectScreen: (key: ScreenKey) => void
}) {
  const items: {
    key: ScreenKey
    brand: Brand
    mode: 'ios' | 'desktop'
    title: string
    subtitle: string
  }[] = [
    {
      key: 'enbd-ios',
      brand: 'enbd',
      mode: 'ios',
      title: `Emirates NBD — iOS Mobile (${lang.toUpperCase()})`,
      subtitle: `${lang === 'ar' ? 'Tajawal RTL' : 'Plus Jakarta Sans'} · Navy #072447 card · 16px action tiles`,
    },
    {
      key: 'ei-ios',
      brand: 'ei',
      mode: 'ios',
      title: `Emirates Islamic — iOS Mobile (${lang.toUpperCase()})`,
      subtitle: `${lang === 'ar' ? 'Almarai RTL' : 'Poppins'} · Deep purple #461E57 hero · Joined strip`,
    },
    {
      key: 'enbd-desktop',
      brand: 'enbd',
      mode: 'desktop',
      title: `Emirates NBD — Desktop Web (${lang.toUpperCase()})`,
      subtitle: `${lang === 'ar' ? 'Tajawal RTL' : 'Plus Jakarta Sans'} · Cool grey #D9D9D6 strokes · 8/4 rail`,
    },
    {
      key: 'ei-desktop',
      brand: 'ei',
      mode: 'desktop',
      title: `Emirates Islamic — Desktop Web (${lang.toUpperCase()})`,
      subtitle: `${lang === 'ar' ? 'Almarai RTL' : 'Poppins'} · Warm canvas #F6F3F7 · Covered Card`,
    },
  ]

  return (
    <div className="studio-page">
      <div className="studio-hero-head">
        <div>
          <span className="studio-eyebrow">8-DASHBOARD SYSTEM OVERVIEW · {lang === 'ar' ? 'ARABIC (RTL)' : 'ENGLISH (LTR)'}</span>
          <h1>UAE Banking Design System · Dashboard Matrix</h1>
          <p>
            Click any dashboard to inspect full-size, use keys 1–4 to switch screens, or toggle English / Arabic to preview all 8 branded experiences.
          </p>
        </div>
        <div className="studio-inline-actions">
          <button
            type="button"
            className="studio-pill-btn"
            aria-pressed={lang === 'en'}
            onClick={() => onChangeLang('en')}
          >
            English (LTR)
          </button>
          <button
            type="button"
            className="studio-pill-btn"
            aria-pressed={lang === 'ar'}
            onClick={() => onChangeLang('ar')}
          >
            العربية Arabic (RTL)
          </button>
        </div>
      </div>

      <div className="studio-four-grid">
        {items.flatMap((item) => (option === 'compare' ? [false, true] : [option === 'bold']).map((bold) => (
          <div key={`${item.key}-${bold}`} className="studio-preview-card">
            <div className="studio-preview-card__head">
              <div>
                <strong>{item.title}{bold ? ' · Bold' : ''}</strong>
                <span>{bold ? 'Bold option · same tokens, data and features' : item.subtitle}</span>
              </div>
              <button
                type="button"
                className="studio-open-btn"
                onClick={() => onSelectScreen(item.key)}
              >
                Open full view →
              </button>
            </div>

            <div
              className={`studio-preview-stage ${item.mode === 'ios' ? 'is-mobile' : 'is-desktop'}`}
              onClick={() => onSelectScreen(item.key)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') onSelectScreen(item.key)
              }}
            >
              <DashboardStateProvider
                brand={item.brand}
                hidden={hidden}
                toggleHidden={onToggleHidden}
                lang={lang}
                dataState="ready"
              >
                <div
                  className="theme studio-scale-wrap"
                  dir={lang === 'ar' ? 'rtl' : 'ltr'}
                  style={themeVariables(item.brand, lang)}
                >
                  {item.mode === 'ios' ? (
                    <div className="studio-scaled-mobile">
                      {bold ? <BoldMobile previewOnly /> : <Mobile previewOnly />}
                    </div>
                  ) : (
                    <div className="studio-scaled-desktop">
                      {bold ? <BoldDesktop previewOnly /> : <Desktop previewOnly />}
                    </div>
                  )}
                </div>
              </DashboardStateProvider>
            </div>
          </div>
        )))}
      </div>
    </div>
  )
}

/* -----------------------------------------------------------
   2. Brand Guide View (Official vs Live Verified vs Proposed)
   ----------------------------------------------------------- */
export function BrandGuideView({
  brand,
  onSelectBrand,
  onOpenScreen,
}: {
  brand: Brand
  onSelectBrand: (b: Brand) => void
  onOpenScreen: (key: ScreenKey) => void
}) {
  const iconSample = ['home', 'savings', 'credit_card', 'swap_horiz', 'notifications', 'trending_up']

  return (
    <div className="studio-page">
      <div className="studio-hero-head">
        <div>
          <span className="studio-eyebrow">BRAND RESEARCH &amp; IDENTITY MODES</span>
          <h1>Emirates NBD vs Emirates Islamic</h1>
          <p>
            Collection 01 (Brand) switches one shared component library between two UAE retail banking identities — clearly separating verified specifications from proposed UI tokens.
          </p>
        </div>
        <div className="studio-inline-actions">
          <button
            type="button"
            className="studio-pill-btn"
            onClick={() => onOpenScreen(brand === 'enbd' ? 'enbd-ios' : 'ei-ios')}
          >
            Preview {brand === 'enbd' ? 'ENBD' : 'EI'} Mobile →
          </button>
          <button
            type="button"
            className="studio-pill-btn"
            onClick={() => onOpenScreen(brand === 'enbd' ? 'enbd-desktop' : 'ei-desktop')}
          >
            Preview {brand === 'enbd' ? 'ENBD' : 'EI'} Desktop →
          </button>
        </div>
      </div>

      <div className="studio-brand-split">
        {(
          [
            {
              id: 'enbd' as Brand,
              name: 'Emirates NBD',
              badge: 'Official Brand Guidelines (Verified)',
              font: 'Plus Jakarta Sans (EN · fallback Roboto) · Tajawal (AR · fallback Myriad)',
              icons: 'Material Symbols Rounded (Weight 200 · Grade 0)',
              radii: '16px containers · 12px buttons · 22px circular avatar',
              headerStyle: 'Light utility bar (#FFFFFF) + cool neutral dividers + dark navy (#072447) Balance panel',
              terminology: 'Loans · Invest · Signature Credit Card',
              tone: 'Confident, modern, clean, trustworthy',
              offerImg: '/brand/enbd-offer.jpg',
              swatches: [
                { label: 'Primary Navy (Official)', hex: '#072447' },
                { label: 'Accent Blue (Official)', hex: '#2765FF' },
                { label: 'Charcoal (Official)', hex: '#4C515A' },
                { label: 'Muted Grey (Official)', hex: '#9295A0' },
                { label: 'Cool Grey (Official)', hex: '#D9D9D6' },
                { label: 'Warm Grey (Official)', hex: '#D7D2CB' },
              ],
            },
            {
              id: 'ei' as Brand,
              name: 'Emirates Islamic',
              badge: 'Live Site Verified + Proposed UI Tokens',
              font: 'Poppins (EN · verified live) · Almarai (AR · verified live)',
              icons: 'Material Symbols Outlined (0px corner precision · verified live)',
              radii: '12px containers · 8px buttons · 8px square avatar + 3+1 brand bar motif',
              headerStyle: 'Deep purple (#461E57) hero + elevated white (#FFFFFF) Balance on #F6F3F7 canvas',
              terminology: 'Finance · Shariah-compliant investing · Covered Card',
              tone: 'Elegant, trustworthy, contemporary, restrained purple',
              offerImg: '/brand/ei-offer.jpg',
              swatches: [
                { label: 'Deep Purple (Verified)', hex: '#461E57' },
                { label: 'Teal Accent (Live Site)', hex: '#64BFB5' },
                { label: 'Purple (Proposed UI)', hex: '#684477' },
                { label: 'Light Purple (Proposed)', hex: '#EAE2ED' },
                { label: 'Canvas (Proposed UI)', hex: '#F6F3F7' },
                { label: 'Dark Text (Proposed)', hex: '#39313D' },
              ],
            },
          ] as const
        ).map((b) => (
          <section
            key={b.id}
            className={`studio-card studio-brand-card ${brand === b.id ? 'is-focused' : ''}`}
            onClick={() => onSelectBrand(b.id)}
          >
            <div
              className="studio-brand-banner"
              style={{
                background: b.id === 'ei' ? '#461E57' : '#FFFFFF',
                color: b.id === 'ei' ? '#FFFFFF' : '#072447',
                borderBottom: '1px solid rgba(0,0,0,0.08)',
              }}
            >
              <DashboardStateProvider brand={b.id} hidden={false} toggleHidden={() => {}} lang="en" dataState="ready">
                <Logo height={34} />
              </DashboardStateProvider>
              <span className="studio-evidence-pill">{b.badge}</span>
            </div>

            <div className="studio-brand-body">
              <div className="studio-swatch-row">
                {b.swatches.map((sw) => (
                  <div key={sw.hex} className="studio-swatch-chip">
                    <span className="studio-swatch-color" style={{ background: sw.hex }} />
                    <strong>{sw.label}</strong>
                    <code>{sw.hex}</code>
                  </div>
                ))}
              </div>

              <dl className="studio-spec-list">
                <div><dt>Typography</dt><dd>{b.font}</dd></div>
                <div><dt>Iconography</dt><dd>{b.icons}</dd></div>
                <div><dt>Corner Geometry</dt><dd>{b.radii}</dd></div>
                <div><dt>Header &amp; Balance</dt><dd>{b.headerStyle}</dd></div>
                <div><dt>Domain Language</dt><dd>{b.terminology}</dd></div>
                <div><dt>Character</dt><dd>{b.tone}</dd></div>
              </dl>

              <div className="studio-icon-strip">
                <span className="studio-mini-label">Icon Sample ({b.id.toUpperCase()})</span>
                <div className="studio-icon-row">
                  <DashboardStateProvider brand={b.id} hidden={false} toggleHidden={() => {}} lang="en" dataState="ready">
                    {iconSample.map((ic) => (
                      <span key={ic} className="studio-icon-cell" title={ic}>
                        <Icon name={ic} size={22} />
                      </span>
                    ))}
                  </DashboardStateProvider>
                </div>
              </div>

              <div className="studio-photo-strip">
                <img src={b.offerImg} alt={`${b.name} offer visual direction`} />
                <div>
                  <strong>Photography Direction</strong>
                  <span>
                    {b.id === 'enbd'
                      ? 'Cinematic, evening/night urban lighting with deep blue atmosphere.'
                      : 'Warm daylight, family & shared moments in authentic regional context.'}
                  </span>
                </div>
              </div>
            </div>
          </section>
        ))}
      </div>

      <section className="studio-card studio-callout">
        <strong>Verified Specs vs Proposed UI Tokens &amp; Contrast Guardrails</strong>
        <p>
          <strong>ENBD verified official:</strong> Navy <code>#072447</code> on <code>#FFFFFF</code> is <strong>15.53:1</strong>; Charcoal <code>#4C515A</code> is <strong>7.98:1</strong>; Accent <code>#2765FF</code> on white is <strong>4.78:1</strong> (whereas on light grey search fills it drops to 4.38:1, so interactive links on tint use AA <code>#1A54E8</code> at <strong>5.53:1</strong>); <code>#9295A0</code> (2.99:1) is muted non-text only; <code>#D9D9D6</code> / <code>#D7D2CB</code> are divider-only.
          <br />
          <strong>EI verified live site vs proposed:</strong> Inspection of <code>emiratesislamic.ae</code> confirms <code>#461E57</code> (primary), <code>#64BFB5</code> (teal accent), <code>Poppins</code> (EN), and <code>Almarai</code> (AR), superseding <code>Inter</code> / <code>IBM Plex Sans Arabic</code>. Proposed UI tokens add <code>#684477</code> (7.83:1 on white), <code>#39313D</code> (11.35:1 on <code>#F6F3F7</code>), and <code>#8D6E99</code> (3.05:1 header divider on <code>#461E57</code>); teal <code>#64BFB5</code> stays off white text (2.17:1) and pairs only with <code>#461E57</code> (<strong>6.10:1</strong>).
        </p>
      </section>
    </div>
  )
}

/* -----------------------------------------------------------
   3. Design Foundations & All 6 Variable Collections
   ----------------------------------------------------------- */
export function FoundationsView({ brand, lang = 'en' }: { brand: Brand; lang?: Lang }) {
  const modeIndex = brand === 'enbd' ? 0 : 1
  const colorKeys = Object.keys(tokens.brand).filter((k) => k.startsWith('color/')) as (keyof typeof tokens.brand)[]
  const shapeKeys = Object.keys(tokens.brand).filter((k) => k.startsWith('shape/') || k.startsWith('layout/')) as (keyof typeof tokens.brand)[]
  const labelKeys = Object.keys(tokens.brand).filter((k) => k.startsWith('label/') || k.startsWith('font/')) as (keyof typeof tokens.brand)[]

  return (
    <div
      className="studio-page theme"
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      style={themeVariables(brand, lang)}
    >
      <div className="studio-hero-head">
        <div>
          <span className="studio-eyebrow">
            UAE BANKING DESIGN SYSTEM · 6 VARIABLE COLLECTIONS · {brand === 'enbd' ? 'EMIRATES NBD' : 'EMIRATES ISLAMIC'} ({lang.toUpperCase()})
          </span>
          <h1>Foundations, Variable Collections &amp; Tokens</h1>
          <p>
            Bound live to <code>tokens.json</code>. Toggle Brand (<code>Emirates NBD | Emirates Islamic</code>) and Language (<code>EN | AR</code>) above to inspect how all 6 collections resolve.
          </p>
        </div>
      </div>

      {/* Collection 01: Brand */}
      <section className="studio-card">
        <div className="studio-section-head">
          <h2>Collection 01 — Brand ({colorKeys.length} Semantic Colours)</h2>
          <span>Modes: Emirates NBD / Emirates Islamic</span>
        </div>
        <div className="studio-token-grid">
          {colorKeys.map((key) => {
            const hex = String(tokens.brand[key][modeIndex])
            const vsWhite = contrastRatio(hex, '#FFFFFF')
            return (
              <div key={key} className="studio-token-tile">
                <span className="studio-token-swatch" style={{ background: hex }} />
                <div className="studio-token-meta">
                  <strong>{key}</strong>
                  <span>
                    <code>{hex}</code> · {vsWhite}:1 on #FFF
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      <div className="studio-two-col">
        {/* Collection 04: Typography */}
        <section className="studio-card">
          <div className="studio-section-head">
            <h2>Collection 04 — Typography (16 Text Styles)</h2>
            <span>
              {String(tokens.brand[lang === 'ar' ? 'font/arabic' : 'font/english'][modeIndex])} ({lang.toUpperCase()})
            </span>
          </div>
          <div className="studio-type-list">
            {Object.entries(tokens.textStyles).map(([name, [size, line, role]]) => (
              <div key={name} className="studio-type-row">
                <div className="studio-type-meta">
                  <strong>{name}</strong>
                  <span>
                    {size}px / {lang === 'ar' ? Number(line) + 4 : line}px · {role}
                  </span>
                </div>
                <div
                  className="studio-type-sample"
                  style={{
                    fontSize: `${size}px`,
                    lineHeight: `${lang === 'ar' ? Number(line) + 4 : line}px`,
                    fontWeight: role === 'regular' ? 400 : role === 'medium' ? 500 : 600,
                    fontFamily: 'var(--font-family)',
                  }}
                >
                  {name.startsWith('financial')
                    ? 'AED 45,250.00'
                    : lang === 'ar'
                      ? 'الرصيد 45,250.00 درهم'
                      : 'UAE Banking 45,250.00'}
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="studio-stack">
          {/* Collection 02: Spacing */}
          <section className="studio-card">
            <div className="studio-section-head">
              <h2>Collection 02 — Spacing (4px Scale)</h2>
              <span>11 tokens (0–64px)</span>
            </div>
            <div className="studio-spacing-list">
              {Object.entries(tokens.spacing).map(([key, px]) => (
                <div key={key} className="studio-spacing-row">
                  <code>spacing/{key}</code>
                  <div className="studio-spacing-bar" style={{ width: `${Math.max(2, Number(px) * 2.5)}px` }} />
                  <span>{px}px</span>
                </div>
              ))}
            </div>
          </section>

          {/* Collection 03: Radius */}
          <section className="studio-card">
            <div className="studio-section-head">
              <h2>Collection 03 — Radius &amp; Brand Geometry</h2>
              <span>6 tokens (none–full)</span>
            </div>
            <div className="studio-shape-grid">
              {Object.entries(tokens.radius).map(([key, ref]) => {
                const resolved =
                  typeof ref === 'number'
                    ? ref
                    : Number(tokens.brand[ref as keyof typeof tokens.brand][modeIndex])
                return (
                  <div
                    key={key}
                    className="studio-shape-pill"
                    style={{ borderRadius: `${Math.min(28, resolved)}px` }}
                  >
                    <code>radius/{key}</code>
                    <strong>{resolved}px</strong>
                  </div>
                )
              })}
              {shapeKeys.map((key) => {
                const val = Number(tokens.brand[key][modeIndex])
                return (
                  <div key={key} className="studio-shape-pill" style={{ borderRadius: `${val}px` }}>
                    <code>{key}</code>
                    <strong>{val}px</strong>
                  </div>
                )
              })}
            </div>
            <div className="studio-copy-table">
              {labelKeys.map((key) => (
                <div key={key} className="studio-copy-row">
                  <code>{key}</code>
                  <span>{String(tokens.brand[key][modeIndex])}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Collection 05: Elevation */}
          <section className="studio-card">
            <div className="studio-section-head">
              <h2>Collection 05 — Elevation</h2>
              <span>4 tokens + Effect styles</span>
            </div>
            <div className="ds-elev-grid">
              {Object.entries(tokens.elevation).map(([key, spec]) => (
                <div
                  key={key}
                  className="ds-elev-tile"
                  style={{
                    boxShadow:
                      spec.blur === 0
                        ? 'none'
                        : `0 ${spec.y}px ${spec.blur}px ${spec.spread}px rgb(10 20 40 / ${spec.opacity})`,
                  }}
                >
                  <code>elevation/{key}</code>
                  <span>
                    y={spec.y} · blur={spec.blur}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* Collection 06: Layout */}
          <section className="studio-card">
            <div className="studio-section-head">
              <h2>Collection 06 — Layout</h2>
              <span>Mobile (402) · Tablet (834) · Desktop (1440)</span>
            </div>
            <div className="studio-copy-table">
              {Object.entries(tokens.layout).map(([key, val]) => (
                <div key={key} className="studio-copy-row">
                  <code>{key}</code>
                  <span>{key.endsWith('/columns') ? `${val} cols` : `${val}px`}</span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}

/* -----------------------------------------------------------
   4. Components Library View (Complete Multi-Category System)
   ----------------------------------------------------------- */
type KitCat = 'all' | 'navigation' | 'buttons' | 'banking' | 'dashboard' | 'forms'

export function ComponentsLibraryView({
  brand,
  lang = 'en',
  hidden,
  onToggleHidden,
}: {
  brand: Brand
  lang?: Lang
  hidden: boolean
  onToggleHidden: () => void
}) {
  const [quickMode, setQuickMode] = useState<4 | 5>(4)
  const [category, setCategory] = useState<KitCat>('all')
  const t = uiText[lang]

  const findQA = (id: string) => {
    const item = ALL_QUICK_ACTIONS.find((q) => q.id === id)!
    return { label: item.label[lang], icon: item.icon }
  }
  const quickItems4 = ['qa-transfer', 'qa-bills', 'qa-cards', 'qa-services'].map(findQA)
  const quickItems5 = ['qa-transfer', 'qa-bills', 'qa-cards', 'qa-beneficiary', 'qa-services'].map(findQA)
  const show = (cat: KitCat) => category === 'all' || category === cat

  return (
    <div className="studio-page">
      <div className="studio-hero-head">
        <div>
          <span className="studio-eyebrow">
            COMPONENTS LIBRARY · {brand === 'enbd' ? 'EMIRATES NBD' : 'EMIRATES ISLAMIC'} · {lang.toUpperCase()}
          </span>
          <h1>Reusable Enterprise Banking Component Library</h1>
          <p>
            Every component renders live inside a single parent <code>DashboardStateProvider</code> +{' '}
            <code>themeVariables(brand, lang)</code> context supporting both brands and RTL mirroring.
          </p>
        </div>
        <div className="studio-inline-actions">
          <button type="button" className="studio-pill-btn" onClick={onToggleHidden}>
            {hidden ? 'Show Balances' : 'Hide Balances'}
          </button>
          <button
            type="button"
            className="studio-pill-btn"
            onClick={() => setQuickMode((m) => (m === 4 ? 5 : 4))}
          >
            Quick Actions: {quickMode} tiles
          </button>
        </div>
      </div>

      <div className="ds-cat-bar" role="tablist" aria-label="Component categories">
        {(
          [
            ['all', 'All Categories'],
            ['navigation', 'Navigation'],
            ['buttons', 'Buttons & Variants'],
            ['banking', 'Banking'],
            ['dashboard', 'Dashboard'],
            ['forms', 'Forms & Feedback'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            className="studio-pill-btn"
            aria-pressed={category === id}
            onClick={() => setCategory(id)}
          >
            {label}
          </button>
        ))}
      </div>

      <DashboardStateProvider brand={brand} hidden={hidden} toggleHidden={onToggleHidden} lang={lang} dataState="ready">
        <div
          className="theme ds-sections"
          data-brand={brand}
          dir={lang === 'ar' ? 'rtl' : 'ltr'}
          style={themeVariables(brand, lang)}
        >
          {show('navigation') && (
            <section className="studio-card">
              <div className="studio-section-head">
                <h2>Navigation Components</h2>
                <span>Sidebar · Breadcrumbs · Profile Menu · Search · Section Header</span>
              </div>
              <div className="studio-comp-grid">
                <div className="studio-comp-card">
                  <div className="studio-comp-label">
                    <code>Inputs/Search Field</code> &amp; <code>Layout/Section Header</code>
                    <span>Header &amp; section navigation</span>
                  </div>
                  <div className="studio-stack">
                    <SearchField placeholder={t.searchDesktop} />
                    <SectionHeader title={t.accounts} action={t.viewAll} />
                  </div>
                </div>
                <div className="studio-comp-card">
                  <div className="studio-comp-label">
                    <code>Navigation/Wealth Link</code> &amp; <code>Notification Bell</code>
                    <span>Brand terminology &amp; badge tokens</span>
                  </div>
                  <WealthServices />
                </div>
              </div>
              <NavigationSystemShowcase brand={brand} lang={lang} />
            </section>
          )}

          {show('buttons') && (
            <section className="studio-card">
              <div className="studio-section-head">
                <h2>Buttons &amp; Interactive Properties</h2>
                <span>Primary · Secondary · Tertiary · Text · Icon · Destructive · Disabled × States × Sizes</span>
              </div>
              <ButtonMatrixShowcase lang={lang} />
            </section>
          )}

          {show('banking') && (
            <section className="studio-card">
              <div className="studio-section-head">
                <h2>Banking Components</h2>
                <span>Balance Overview · Accounts · Debit &amp; Credit/Covered Cards · Transactions · Beneficiaries</span>
              </div>
              <div className="studio-comp-grid">
                <div className="studio-comp-card">
                  <div className="studio-comp-label">
                    <code>Banking/Balance Overview</code>
                    <span>Visible / Hidden privacy toggle</span>
                  </div>
                  <BalanceOverview action={t.viewDetails} />
                </div>
                <div className="studio-comp-card">
                  <div className="studio-comp-label">
                    <code>Banking/Account Card</code>
                    <span>Savings &amp; Current balances</span>
                  </div>
                  <AccountList />
                </div>
                <div className="studio-comp-card">
                  <div className="studio-comp-label">
                    <code>Banking/Credit &amp; Debit Card</code>
                    <span>Branded card artwork &amp; limits</span>
                  </div>
                  <CardList />
                </div>
                <div className="studio-comp-card">
                  <div className="studio-comp-label">
                    <code>Banking/Transaction Row</code>
                    <span>Completed / Pending / Declined states</span>
                  </div>
                  <TransactionList limit={6} />
                </div>
              </div>
              <BankingExtrasShowcase brand={brand} lang={lang} hidden={hidden} />
            </section>
          )}

          {show('dashboard') && (
            <section className="studio-card">
              <div className="studio-section-head">
                <h2>Dashboard Components</h2>
                <span>Quick Actions · Offer Card · Notification &amp; Message Items · Section States</span>
              </div>
              <div className="studio-comp-grid">
                <div className="studio-comp-card">
                  <div className="studio-comp-label">
                    <code>Actions/Quick Action</code>
                    <span>{brand === 'enbd' ? '8px gap · 16px tiles' : '1px divider · joined strip'}</span>
                  </div>
                  <div className="studio-comp-surface">
                    <QuickActions items={quickMode === 4 ? quickItems4 : quickItems5} />
                  </div>
                </div>
                <div className="studio-comp-card">
                  <div className="studio-comp-label">
                    <code>Feedback/Notification</code> &amp; <code>Message Item</code>
                    <span>Urgent status icon &amp; inline action</span>
                  </div>
                  <NotificationList limit={3} />
                </div>
                <div className="studio-comp-card">
                  <div className="studio-comp-label">
                    <code>Offers/Offer Card</code>
                    <span>Brand photography &amp; card copy</span>
                  </div>
                  <OfferCard />
                </div>
              </div>
            </section>
          )}

          {show('forms') && (
            <section className="studio-card">
              <div className="studio-section-head">
                <h2>Form &amp; Feedback Components</h2>
                <span>Inputs · Dropdown · Date Picker · Toggles · Alerts · Toast · Modal · Bottom Sheet · States</span>
              </div>
              <FormsAndFeedbackShowcase lang={lang} />
            </section>
          )}
        </div>
      </DashboardStateProvider>
    </div>
  )
}

/* -----------------------------------------------------------
   5. Arabic RTL & Responsive Patterns View (Pages 10 & 11)
   ----------------------------------------------------------- */
export function PatternsView({
  hidden,
  onToggleHidden,
  onSelectScreen,
}: {
  hidden: boolean
  onToggleHidden: () => void
  onSelectScreen: (key: ScreenKey) => void
}) {
  const [simBrand, setSimBrand] = useState<Brand>('enbd')
  const [simLang, setSimLang] = useState<Lang>('en')
  const [simViewport, setSimViewport] = useState<'mobile' | 'tablet' | 'desktop'>('tablet')

  const combos: { brand: Brand; lang: Lang; label: string; font: string; screen: ScreenKey }[] = [
    { brand: 'enbd', lang: 'en', label: 'Emirates NBD + English (LTR)', font: 'Plus Jakarta Sans', screen: 'enbd-ios' },
    { brand: 'enbd', lang: 'ar', label: 'Emirates NBD + Arabic (RTL)', font: 'Tajawal (+4px line)', screen: 'enbd-ios' },
    { brand: 'ei', lang: 'en', label: 'Emirates Islamic + English (LTR)', font: 'Poppins', screen: 'ei-ios' },
    { brand: 'ei', lang: 'ar', label: 'Emirates Islamic + Arabic (RTL)', font: 'Almarai (+4px line)', screen: 'ei-ios' },
  ]

  const resizeRules = [
    ['Balance Overview', 'FILL × HUG (1-col stack)', 'FILL × HUG (2-col split)', 'FILL × HUG (8-col 2-split)', 'Card height hugs text; divider flips border-inline-start'],
    ['Quick Actions Strip', 'FILL × HUG (4 cols, 84px min)', 'FILL × HUG (5 cols, 80px)', 'FILL × HUG (5 cols, 80px)', 'Equal 1fr tiles; Enforced 8px ENBD gap / 1px EI rule'],
    ['Account / Tx Row', 'FILL × HUG (stacked end meta)', 'FILL × HUG (52px table row)', 'FILL × HUG (52px table row)', '40px icon tile & amounts stay FIXED width'],
    ['Bank Card Row', '3-col wrap (`88×56` FIXED)', '4-col single row (`64×42`)', '4-col single row (`64×42`)', 'Artwork & Manage button stay FIXED width'],
    ['Offer Card', 'VERTICAL (`148px` top image)', 'VERTICAL (`148px` in 2-col)', 'HORIZONTAL (`128px` thumb)', 'HUG text height; photo uses FILL/crop'],
    ['Desktop Sidebar', 'Drawer / hidden (`Bottom Bar`)', 'Optional `256px` / `72px` rail', 'FIXED `256px` / `72px` rail', 'Swaps side automatically in Arabic RTL'],
  ]

  return (
    <div className="studio-page">
      <div className="studio-hero-head">
        <div>
          <span className="studio-eyebrow">RESPONSIVE LAYOUT SYSTEM &amp; RTL ARCHITECTURE</span>
          <h1>Mobile, Tablet &amp; Desktop Grid System + RTL Rules</h1>
          <p>
            Anchored to our <code>402 × 874</code> Mobile and <code>1440 × 1024</code> Desktop layouts, bridging cleanly through an <code>834 × 1194</code> Tablet grid across all 8 Brand × Language combinations.
          </p>
        </div>
      </div>

      {/* Live Multi-Breakpoint & 8-Combination Simulator */}
      <section className="studio-card">
        <div className="studio-section-head">
          <h2>Interactive Responsive Viewport &amp; Brand/Language Simulator</h2>
          <span>402px Mobile · 834px Tablet · 1440px Desktop</span>
        </div>
        <div className="ds-prop-controls">
          <div className="ds-prop-group">
            <span>Breakpoint:</span>
            {(
              [
                ['mobile', 'Mobile (402 × 874 · 4-col)'],
                ['tablet', 'Tablet (834 × 1194 · 8-col)'],
                ['desktop', 'Desktop (1440 × 1024 · 12-col)'],
              ] as const
            ).map(([id, lbl]) => (
              <button
                key={id}
                type="button"
                className="studio-pill-btn"
                aria-pressed={simViewport === id}
                onClick={() => setSimViewport(id)}
              >
                {lbl}
              </button>
            ))}
          </div>
          <div className="ds-prop-group">
            <span>Brand / Lang:</span>
            <button type="button" className="studio-pill-btn" aria-pressed={simBrand === 'enbd'} onClick={() => setSimBrand('enbd')}>Emirates NBD</button>
            <button type="button" className="studio-pill-btn" aria-pressed={simBrand === 'ei'} onClick={() => setSimBrand('ei')}>Emirates Islamic</button>
            <button type="button" className="studio-pill-btn" aria-pressed={simLang === 'en'} onClick={() => setSimLang('en')}>EN (LTR)</button>
            <button type="button" className="studio-pill-btn" aria-pressed={simLang === 'ar'} onClick={() => setSimLang('ar')}>AR (RTL)</button>
          </div>
        </div>

        <div className="ds-resp-stage">
          <DashboardStateProvider
            brand={simBrand}
            hidden={hidden}
            toggleHidden={onToggleHidden}
            lang={simLang}
            dataState="ready"
          >
            <div
              className={`theme ${
                simViewport === 'mobile'
                  ? 'ds-mobile-frame'
                  : simViewport === 'tablet'
                    ? 'ds-tablet-frame is-tablet-mode'
                    : 'ds-desktop-frame'
              }`}
              dir={simLang === 'ar' ? 'rtl' : 'ltr'}
              style={themeVariables(simBrand, simLang)}
            >
              {simViewport === 'mobile' ? <Mobile previewOnly /> : <Desktop previewOnly />}
            </div>
          </DashboardStateProvider>
        </div>
      </section>

      {/* Complete Breakpoint Specification Table */}
      <section className="studio-card">
        <div className="studio-section-head">
          <h2>Responsive Grid, Margin, Gutter &amp; Navigation Matrix</h2>
          <span>Bound to Collection 06 — Layout</span>
        </div>
        <table className="studio-table">
          <thead>
            <tr>
              <th>Property</th>
              <th>Mobile (0–767px · 402×874 Ref)</th>
              <th>Tablet (768–1023px · 834×1194 Ref)</th>
              <th>Desktop (&gt;=1024px · 1440×1024 Ref)</th>
            </tr>
          </thead>
          <tbody>
            <tr><td><strong>Columns</strong></td><td><code>4</code> columns</td><td><code>8</code> columns</td><td><code>12</code> columns (<code>8</code> main + <code>4</code> aside)</td></tr>
            <tr><td><strong>Page Margins</strong></td><td><code>16px</code> (<code>mobile/page-padding</code>)</td><td><code>32px</code> (<code>tablet/page-padding</code>)</td><td><code>64px</code> wide / <code>32px</code> compact (&lt;=1240px)</td></tr>
            <tr><td><strong>Grid Gutter</strong></td><td><code>16px</code> (<code>mobile/grid-gutter</code>)</td><td><code>24px</code> (<code>tablet/grid-gutter</code>)</td><td><code>24px</code> (<code>desktop/grid-gutter</code>)</td></tr>
            <tr><td><strong>Section Gap</strong></td><td><code>16px</code> (<code>mobile/section-gap</code>)</td><td><code>20px</code> (<code>tablet/section-gap</code>)</td><td><code>24px</code> (<code>desktop/section-gap</code>)</td></tr>
            <tr><td><strong>Max Content Width</strong></td><td><code>370px</code> inner / <code>100%</code> fluid</td><td><code>770px</code> at 834 / <code>100%</code> fluid</td><td><code>1312px</code> (<code>867px</code> main + <code>421px</code> aside)</td></tr>
            <tr><td><strong>Sidebar Width</strong></td><td>None (Bottom Sheet sub-nav)</td><td>Overlay drawer / collapsible <code>72px</code></td><td><code>256px</code> expanded / <code>72px</code> collapsed</td></tr>
            <tr><td><strong>Navigation Pattern</strong></td><td>Top utility header + <code>84px</code> 5-tab bar</td><td>Flex header + scrollable 7-tab bar</td><td>12-col header + 7-tab bar / optional portal rail</td></tr>
          </tbody>
        </table>
      </section>

      {/* Auto Layout Resizing Matrix */}
      <section className="studio-card">
        <div className="studio-section-head">
          <h2>Component Auto Layout &amp; Resizing Constraints</h2>
          <span>Figma FILL / HUG / FIXED rules</span>
        </div>
        <table className="studio-table">
          <thead>
            <tr>
              <th>Component</th>
              <th>Mobile (402px)</th>
              <th>Tablet (834px)</th>
              <th>Desktop (1440px)</th>
              <th>Constraint &amp; RTL Rule</th>
            </tr>
          </thead>
          <tbody>
            {resizeRules.map(([name, m, t, d, note]) => (
              <tr key={name}>
                <td><strong>{name}</strong></td>
                <td><code>{m}</code></td>
                <td><code>{t}</code></td>
                <td><code>{d}</code></td>
                <td>{note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <div className="studio-four-grid">
        {combos.map((c) => (
          <div key={`${c.brand}-${c.lang}`} className="studio-preview-card">
            <div className="studio-preview-card__head">
              <div>
                <strong>{c.label}</strong>
                <span>{c.font}</span>
              </div>
              <button type="button" className="studio-open-btn" onClick={() => onSelectScreen(c.screen)}>
                Inspect →
              </button>
            </div>
            <div className="ds-combo-sample">
              <DashboardStateProvider
                brand={c.brand}
                hidden={hidden}
                toggleHidden={onToggleHidden}
                lang={c.lang}
                dataState="ready"
              >
                <div
                  className="theme"
                  dir={c.lang === 'ar' ? 'rtl' : 'ltr'}
                  style={themeVariables(c.brand, c.lang)}
                >
                  <BalanceOverview action={uiText[c.lang].viewDetails} />
                </div>
              </DashboardStateProvider>
            </div>
          </div>
        ))}
      </div>

      <section className="studio-card">
        <div className="studio-section-head">
          <h2>Arabic &amp; RTL Mirroring Rules Across All Responsive Breakpoints</h2>
          <span>Intentional vs non-mirrored elements</span>
        </div>
        <table className="studio-table">
          <thead>
            <tr>
              <th>Element</th>
              <th>RTL Behaviour</th>
              <th>Rationale</th>
            </tr>
          </thead>
          <tbody>
            <tr><td>Directional arrows &amp; chevrons</td><td>Mirrored (<code>scaleX(-1)</code>)</td><td>Reading flow reverses right-to-left</td></tr>
            <tr><td>Product icons (savings, card, bell, lock)</td><td>Unchanged (Not mirrored)</td><td>Physical metaphors stay upright</td></tr>
            <tr><td>Brand logos &amp; VISA wordmark</td><td>Unchanged (Placement swapped in header)</td><td>Trademark integrity preserved</td></tr>
            <tr><td>Currency &amp; digits (<code>AED 45,250.00</code>)</td><td>Locked LTR (<code>dir="ltr"</code>, <code>tabular-nums</code>)</td><td>Prevents currency/decimal transposition</td></tr>
            <tr><td>Arabic typography &amp; tracking</td><td><code>Tajawal</code> / <code>Almarai</code>, <code>+4px</code> line, <code>0</code> tracking</td><td>Preserves cursive ligatures &amp; diacritics</td></tr>
          </tbody>
        </table>
      </section>
    </div>
  )
}

/* -----------------------------------------------------------
   6. System Documentation & Figma Workflow View
   ----------------------------------------------------------- */
export function UxRationaleView() {
  const hypotheses = [
    ['Balance & quick actions come first', 'Time to locate available balance & start a transfer'],
    ['Quick actions + transfers in main nav', 'Share of visits completed directly from dashboard'],
    ['Card debt separated from headline cash', 'Comprehension test: ask what headline AED figure covers'],
    ['Offers placed after or beside banking content', 'Offer tap rate vs primary task completion & trust score'],
    ['Shared structure & behaviour across brands', 'Task completion speed when repeating flows in second brand'],
    ['One variable-driven component set', 'Engineering & design effort comparison across brand updates'],
  ]

  const figmaPages = [
    ['01 — Overview', 'System architecture matrix + all 8 branded dashboard states + navigation index'],
    ['02 — Foundations', 'Official vs proposed colour boards, WCAG contrast ratios, elevation & grid geometry'],
    ['03 — Variables & Tokens', 'All 6 Figma Variable Collections (Brand, Spacing, Radius, Typography, Elevation, Layout)'],
    ['04 — Typography', '16 bound Text Styles switching font family, weight & +4px Arabic line-height via modes'],
    ['05 — Components', 'Core Brand Assets, Actions/Button variants (Type/State/Size/Icon) & property rules'],
    ['06 — Navigation', 'Mobile/Desktop Headers, Bottom Bar, Desktop Sidebar, Breadcrumbs, Profile Menu, Notification'],
    ['07 — Banking Components', 'Balance Overview, Account Savings/Current, Debit & Credit Cards, Transactions, Beneficiaries'],
    ['08 — Dashboard Components', 'Quick Action, Offer Card, Wealth Summary, Notification/Message, Empty/Error/Loading states'],
    ['09 — Forms & Feedback', 'Inputs, Dropdown, Date Picker, Check/Radio/Toggle, Alerts, Toast, Modal, Bottom Sheet'],
    ['10 — Arabic & RTL', '4 Brand×Language dashboard matrix + directional vs fixed glyph & LTR currency rules'],
    ['11 — Responsive Patterns', 'Mobile 402px vs Desktop 1440px grid anatomy + unchanged 8 dashboard master templates'],
    ['12 — Documentation', 'Governance, naming conventions, mode switching & WCAG 2.1 AA engineering handoff'],
    ['13 — Interaction States', 'Dedicated state specimen matrix: Buttons, Inputs, Cards, Transactions, Notifications & Feedback'],
  ]

  return (
    <div className="studio-page">
      <div className="studio-hero-head">
        <div>
          <span className="studio-eyebrow">SYSTEM DOCUMENTATION &amp; FIGMA IMPLEMENTATION WORKFLOW</span>
          <h1>UAE Banking Design System Specification</h1>
          <p>
            Enterprise governance covering variable modes, parent-level switching, Arabic RTL rules, WCAG 2.1 AA accessibility, UX hypotheses, and the 12-page Figma Plugin workflow.
          </p>
        </div>
      </div>

      <section className="studio-card studio-callout">
        <strong>Figma Delivery Status &amp; Local Plugin Import Workflow</strong>
        <p>
          This workspace builds and previews the design system in React/CSS tokens (no live Figma MCP server is connected in this environment, so Figma Desktop files are not edited directly from here). To materialize all <strong>6 Variable Collections</strong>, <strong>16 bound Text Styles</strong>, <strong>4 Elevation Effect Styles</strong>, <strong>Component Sets</strong>, and <strong>13 Pages</strong> inside Figma Desktop (Paid Team plan required for multi-mode collections):
          <br />
          1. Ensure fonts <code>Plus Jakarta Sans</code>, <code>Poppins</code>, <code>Tajawal</code>, and <code>Almarai</code> are installed/enabled in Figma.
          <br />
          2. Open a blank Figma file → menu <strong>Plugins → Development → Import plugin from manifest...</strong> and select <code>dashboards/figma-plugin/manifest.json</code>.
          <br />
          3. Run <strong>UAE Banking Design System</strong> — rebuild anytime after token edits via <code>node dashboards/figma-plugin/build.mjs</code>.
        </p>
      </section>

      <div className="studio-two-col">
        <section className="studio-card">
          <div className="studio-section-head">
            <h2>Token Naming &amp; Multi-Collection Architecture</h2>
          </div>
          <ol className="studio-ordered-list">
            <li>
              <strong>Semantic Token Path (<code>collection/group/role</code>):</strong> e.g. <code>color/action/primary</code>, <code>radius/medium</code>, <code>textStyles/financial/amount</code> — UI components never reference raw hex values.
            </li>
            <li>
              <strong>Parent Brand Switch (Collection 01 — Brand):</strong> Applying mode <code>Emirates NBD</code> or <code>Emirates Islamic</code> on a parent dashboard frame updates every fill, stroke, corner radius alias, font family, and domain term automatically.
            </li>
            <li>
              <strong>Cross-Collection Language Switch (Collection 04 — Typography):</strong> Switching <code>English (LTR)</code> ↔ <code>Arabic (RTL)</code> aliases <code>font/english</code> or <code>font/arabic</code> from Brand and adds <code>+4px</code> line-height automatically.
            </li>
            <li>
              <strong>Structural Variants (Where Variables Stop):</strong> Direction (`Dir=LTR|RTL`), Card/Account type, SVG Logo (`Brand=enbd|ei`), and Privacy masking use explicit Component Variant &amp; Boolean properties rather than separate component libraries.
            </li>
          </ol>
        </section>

        <section className="studio-card">
          <div className="studio-section-head">
            <h2>13-Page Figma File Architecture</h2>
          </div>
          <table className="studio-table">
            <thead>
              <tr>
                <th>Page</th>
                <th>Contents &amp; Purpose</th>
              </tr>
            </thead>
            <tbody>
              {figmaPages.map(([p, desc]) => (
                <tr key={p}>
                  <td><code>{p}</code></td>
                  <td>{desc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>

      <section className="studio-card">
        <div className="studio-section-head">
          <h2>UX Hypotheses to Validate With Banking Customers</h2>
          <span>Evidence status: Proposed</span>
        </div>
        <div className="studio-hypo-grid">
          {hypotheses.map(([decision, test], idx) => (
            <div key={decision} className="studio-hypo-card">
              <span className="studio-hypo-num">0{idx + 1}</span>
              <strong>{decision}</strong>
              <span>Validation plan: {test}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="studio-card">
        <div className="studio-section-head">
          <h2>Component Integration &amp; Consistency Audit</h2>
          <span>Verified across all 8 dashboards (ENBD/EI · EN/AR · Mobile/Desktop)</span>
        </div>
        <table className="studio-table">
          <thead>
            <tr>
              <th>Component</th>
              <th>Prior Status</th>
              <th>Issues Found</th>
              <th>Changes Applied</th>
              <th>Final Status</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><code>NotificationBell</code> &amp; <code>UserAvatar</code></td>
              <td>Duplicated inline</td>
              <td>Repeated button+badge/avatar markup in Mobile &amp; Desktop headers; physical <code>right: 3px</code> badge offset; Figma header built raw <code>bell()</code>.</td>
              <td>Extracted shared components in <code>components.tsx</code>, logical <code>inset-inline-end</code>, and <code>Navigation/Notification Icon</code> instances (<code>On=Hero|Header</code>).</td>
              <td>Integrated</td>
            </tr>
            <tr>
              <td><code>SectionHeader</code> &amp; <code>BalanceOverview</code> CTAs</td>
              <td>Partial localization</td>
              <td>Hardcoded English strings (<code>"View details"</code>, <code>"View all"</code>, <code>"Session locked"</code>) passed from Mobile &amp; Desktop shells.</td>
              <td>Bound all labels to <code>uiText[lang]</code> across all 8 dashboard call sites.</td>
              <td>Verified</td>
            </tr>
            <tr>
              <td><code>CardList</code> &amp; <code>BankCard</code></td>
              <td>Partial token/BiDi</td>
              <td>Inline <code>AED</code> string concatenation in available credit; masked dots flipped in Arabic RTL (<code>4821 ....</code>).</td>
              <td>Swapped raw string for <code>&lt;Amount /&gt;</code>, added <code>dir="ltr"</code> mask wrapper, locked card frame <code>direction: ltr</code>.</td>
              <td>Verified</td>
            </tr>
            <tr>
              <td><code>SkeletonRows</code> &amp; <code>EmptyStateNotice</code></td>
              <td>Duplicated</td>
              <td>Repeated skeleton markup &amp; English-only empty messages across 4 lists; raw slate hexes in Figma loading/urgent pill.</td>
              <td>Unified reusable components with localized EN/AR messages; mapped Figma skeletons &amp; urgent badge to semantic variables.</td>
              <td>Integrated</td>
            </tr>
            <tr>
              <td><code>ToastBanner</code> &amp; <code>QuickActions</code></td>
              <td>Raw colors / physical margins</td>
              <td>Hardcoded <code>#111827</code> toast fill &amp; <code>#fef3c7</code> pill; physical <code>margin: 6px 2px 0 auto</code> &amp; <code>right: 8px</code> offer dismiss button.</td>
              <td>Extracted <code>&lt;ToastBanner /&gt;</code> using <code>var(--color-brand-primary)</code> &amp; <code>--elevation-large</code>; logical inline spacing &amp; token tint.</td>
              <td>Integrated</td>
            </tr>
            <tr>
              <td><code>SubScreenShell</code> Back Button</td>
              <td>RTL defect</td>
              <td><code>scaleX(-1)</code> applied to whole button inverted text characters in Arabic mode; hardcoded English label.</td>
              <td>Used localized label + directional <code>chevron_right</code> icon scaling only.</td>
              <td>Fixed</td>
            </tr>
          </tbody>
        </table>
      </section>

      <section className="studio-card">
        <div className="studio-section-head">
          <h2>Content &amp; Bilingual Localisation Standard (EN / AR UAE Banking)</h2>
          <span>Natural UAE financial copy · Non-literal translation · LTR/RTL isolation</span>
        </div>
        <table className="studio-table">
          <thead>
            <tr>
              <th>Content Area</th>
              <th>English Standard (ENBD / EI)</th>
              <th>Arabic Standard (Natural UAE)</th>
              <th>Formatting &amp; LTR/RTL Rules</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Product Terminology</strong></td>
              <td>ENBD: <code>Loans</code>, <code>Interest</code>, <code>Credit Card</code><br />EI: <code>Finance</code>, <code>Expected profit</code>, <code>Covered Card</code></td>
              <td>ENBD: <code>القروض</code>، <code>فائدة</code>، <code>بطاقة ائتمانية</code><br />EI: <code>التمويل / المرابحة</code>، <code>ربح متوقع</code>، <code>البطاقة المغطاة</code></td>
              <td>Never swap interest terms into Shariah journeys; keep ENBD/EI lexicons strictly isolated via brand variables.</td>
            </tr>
            <tr>
              <td><strong>Currency &amp; Numbers</strong></td>
              <td><code>AED 45,250.00</code>, <code>−AED 186.45</code>, <code>+AED 18,500.00</code></td>
              <td><code>AED 45,250.00</code> (Western digits <code>0–9</code>) · <code>•••• 4821</code></td>
              <td>Wrap sums, IBANs (<code>AE..</code>), and masks in <code>dir="ltr"</code> with <code>tabular-nums</code> so digits and minus signs never invert in RTL.</td>
            </tr>
            <tr>
              <td><strong>Dates</strong></td>
              <td>Header: <code>Thursday, 24 December 2026</code><br />Row: <code>Today</code>, <code>23 Dec</code>, <code>Due 5 Jan</code></td>
              <td>Header: <code>الخميس، 24 ديسمبر 2026</code><br />Row: <code>اليوم</code>، <code>23 ديسمبر</code>، <code>تستحق 5 يناير</code></td>
              <td>Use Gregorian UAE banking months; spell short month names (never ambiguous <code>05/01</code>).</td>
            </tr>
            <tr>
              <td><strong>Transactions &amp; Notifications</strong></td>
              <td><code>DEWA · Electricity and water bill</code><br /><code>Card payment due 5 Jan · Pay now</code></td>
              <td><code>هيئة كهرباء ومياه دبي · فاتورة الكهرباء</code><br /><code>دفعة البطاقة مستحقة 5 يناير · ادفع الآن</code></td>
              <td>Replace core-banking codes with plain merchant + instrument label + direct verb CTA.</td>
            </tr>
            <tr>
              <td><strong>Payments &amp; Security</strong></td>
              <td><code>Transfer of AED 1,500.00 completed · Ref #UAE-8821</code><br /><code>Never share your OTP — bank staff will never ask.</code></td>
              <td><code>تم تحويل AED 1,500.00 بنجاح · مرجع #UAE-8821</code><br /><code>لا تشارك رمز التحقق (OTP) مع أي شخص، فالبنك لن يطلبه أبداً.</code></td>
              <td>Pair action, amount, recipient/reference, and reassuring non-blaming error suggestions.</td>
            </tr>
          </tbody>
        </table>
      </section>
    </div>
  )
}

/* -----------------------------------------------------------
   7. Interaction States Documentation Page (All 30 States)
   ----------------------------------------------------------- */
export function InteractionStatesView({
  brand,
  lang = 'en',
  hidden = false,
  onToggleHidden,
}: {
  brand: Brand
  lang?: Lang
  hidden?: boolean
  onToggleHidden?: () => void
}) {
  return (
    <div className="studio-page">
      <div className="studio-hero-head">
        <div>
          <span className="studio-eyebrow">
            INTERACTION DESIGN SPECIFICATION · {brand === 'enbd' ? 'EMIRATES NBD' : 'EMIRATES ISLAMIC'} ({lang.toUpperCase()})
          </span>
          <h1>Component Interaction States Documentation</h1>
          <p>
            Every interactive state across Buttons, Inputs, Cards, Transactions, Notifications, and Banking Feedback — bound strictly to semantic tokens, keyboard focus rings, and RTL direction rules without decorative animation.
          </p>
        </div>
      </div>

      <DashboardStateProvider
        brand={brand}
        hidden={hidden}
        toggleHidden={onToggleHidden ?? (() => {})}
        lang={lang}
        dataState="ready"
      >
        <div
          className="theme ds-sections"
          data-brand={brand}
          dir={lang === 'ar' ? 'rtl' : 'ltr'}
          style={themeVariables(brand, lang)}
        >
          <section className="studio-card">
            <div className="studio-section-head">
              <h2>1. Buttons (6 States)</h2>
              <span>Default · Hover · Pressed · Focus · Disabled · Loading</span>
            </div>
            <ButtonStatesGrid lang={lang} />
          </section>

          <section className="studio-card">
            <div className="studio-section-head">
              <h2>2. Inputs (6 States)</h2>
              <span>Empty · Filled · Focus · Error · Disabled · Success</span>
            </div>
            <InputStatesGrid lang={lang} />
          </section>

          <section className="studio-card">
            <div className="studio-section-head">
              <h2>3. Cards (6 States)</h2>
              <span>Default · Selected · Hover · Disabled · Frozen · Expired</span>
            </div>
            <CardStatesGrid brand={brand} lang={lang} />
          </section>

          <section className="studio-card">
            <div className="studio-section-head">
              <h2>4. Transactions (4 States)</h2>
              <span>Completed · Pending · Failed · Reversed</span>
            </div>
            <TransactionStatesGrid lang={lang} />
          </section>

          <section className="studio-card">
            <div className="studio-section-head">
              <h2>5. Notifications (4 States)</h2>
              <span>Read · Unread · Important · Dismissed</span>
            </div>
            <NotificationStatesGrid lang={lang} />
          </section>

          <section className="studio-card">
            <div className="studio-section-head">
              <h2>6. Banking Feedback (4 States)</h2>
              <span>Success · Error · Warning · Information</span>
            </div>
            <FeedbackStatesGrid lang={lang} />
          </section>
        </div>
      </DashboardStateProvider>
    </div>
  )
}
