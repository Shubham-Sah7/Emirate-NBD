import { useContext, useRef, useState } from 'react'
import { Eye, SyncPill, useTabScrub, Words } from './Fine'
import { BoldTransfer, Launch } from './BoldFlow'
import {
  AccountList,
  Amount,
  BalanceOverview,
  BankCard,
  CardList,
  Icon,
  Logo,
  MoreOffers,
  NotificationBell,
  NotificationList,
  OfferCard,
  QuickActions,
  QuickSendBar,
  SearchField,
  SectionHeader,
  TransactionList,
  UserAvatar,
  WealthServices,
} from './components'
import { DashboardContext, useDashboard, type NavDestination } from './DashboardStateContext'
import { customer, uiText } from './data'
import {
  clearSurfaceTilt,
  MotionContext,
  motionAllowed,
  Reveal,
  Roll,
  scrollToSection,
  setSurfaceGlow,
  setSurfaceTilt,
  StickySummary,
  useOpening,
  useWalletHeader,
} from './motion'
import { IslandToast } from './Details'
import {
  AccountsSubScreen,
  CardsSubScreen,
  DashboardModal,
  OffersSubScreen,
  ServicesSubScreen,
  WealthSubScreen,
} from './SubScreens'

const tabs: { id: NavDestination; label: string; labelAr: string; icon: string }[] = [
  { id: 'home', label: 'Home', labelAr: 'الرئيسية', icon: 'home' },
  { id: 'wealth', label: 'Wealth', labelAr: 'الثروة', icon: 'bar_chart' },
  { id: 'transfer', label: 'Transfer/Pay', labelAr: 'التحويل', icon: 'swap_horiz' },
  { id: 'services', label: 'Services', labelAr: 'الخدمات', icon: 'room_service' },
  { id: 'offers', label: 'Offers', labelAr: 'العروض', icon: 'sell' },
]

export function StatusBar() {
  return (
    <div className="status-bar" aria-hidden="true">
      <span>9:41</span>
      <span className="status-icons">
        <svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor">
          <rect y="8" width="3" height="4" rx="1" />
          <rect x="5" y="5.5" width="3" height="6.5" rx="1" />
          <rect x="10" y="3" width="3" height="9" rx="1" />
          <rect x="15" width="3" height="12" rx="1" />
        </svg>
        <svg width="17" height="12" viewBox="0 0 17 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <path d="M1.5 4.2a10 10 0 0 1 14 0M4.2 7a6.2 6.2 0 0 1 8.6 0" />
          <circle cx="8.5" cy="10" r="1.1" fill="currentColor" stroke="none" />
        </svg>
        <svg width="27" height="13" viewBox="0 0 27 13" fill="currentColor">
          <rect x=".5" y=".5" width="23" height="12" rx="3.8" fill="none" stroke="currentColor" opacity=".4" />
          <rect x="2" y="2" width="20" height="9" rx="2.5" />
          <path d="M25 4.5v4c.8-.3 1.4-1.1 1.4-2s-.6-1.7-1.4-2Z" opacity=".5" />
        </svg>
      </span>
    </div>
  )
}

const copy = {
  en: { spy: ['Accounts', 'Cards', 'Activity', 'Offers'], payNow: 'Pay now', left: 'Credit left', show: 'Show balances', hide: 'Hide balances' },
  ar: { spy: ['الحسابات', 'البطاقات', 'المعاملات', 'العروض'], payNow: 'ادفع الآن', left: 'الائتمان المتاح', show: 'إظهار الأرصدة', hide: 'إخفاء الأرصدة' },
} as const

/** The balance card. While scrolling it folds into the header and carries the bank card with it. */
function WalletBalance({ onTab }: { onTab: (index: number) => void }) {
  const { hidden, toggleHidden, totalBalance, cards, lang, setNavTab, setActiveModal, dataState } = useDashboard()
  const motion = useContext(MotionContext)
  const bgRef = useRef<HTMLDivElement>(null)
  const t = copy[lang]
  const card = cards.find((c) => c.kind === 'credit')
  const due = card && card.amount > 0
  return (
    <section
      className="balance o-balance"
      aria-label={uiText[lang].totalAvailable}
      onPointerMove={(e) => {
        if (!motion || e.pointerType === 'touch' || !bgRef.current) return
        setSurfaceGlow(bgRef.current, e.clientX, e.clientY)
        setSurfaceTilt(bgRef.current, e.clientX, e.clientY, 8.5)
      }}
      onPointerLeave={() => clearSurfaceTilt(bgRef.current)}
      onPointerCancel={() => clearSurfaceTilt(bgRef.current)}
    >
      <div className="o-veil" />
      <div className="o-bg" ref={bgRef} />
      <div className="balance-label">
        <span className="balance-label-group">
          {uiText[lang].totalAvailable}
          <SyncPill busy={dataState === 'loading'} label={uiText[lang].syncedBadge} />
        </span>
        <button type="button" className="icon-button balance-eye" onClick={toggleHidden} aria-label={hidden ? t.show : t.hide}>
          <Eye closed={hidden} />
        </button>
      </div>
      <div className="balance-value">
        {dataState === 'loading' ? <div className="o-ghost" /> : <Roll value={totalBalance} />}
      </div>
      <button type="button" className="balance-action" onClick={() => setNavTab('accounts')}>
        {uiText[lang].viewDetails}
        <Icon name="chevron_right" size={20} />
      </button>
      <button type="button" className="o-send" onClick={() => setNavTab('transfer')}>
        <Icon name="swap_horiz" size={20} />
        {uiText[lang].sendAction}
      </button>
      <nav className="o-tabs" aria-label={uiText[lang].accounts}>
        {t.spy.map((label, i) => (
          <button key={label} type="button" onClick={() => onTab(i)}>{label}</button>
        ))}
      </nav>
      {card && dataState === 'ready' && (
        <div className="o-pocket">
          <span className="o-fly"><BankCard kind="credit" number={card.number} frozen={card.frozen} /></span>
          <span className="o-pocket-copy">
            {due ? card.label[lang] : t.left} <bdi dir="ltr">{card.number}</bdi>
            <Amount value={due ? card.amount : (card.creditLimit ?? 0)} />
          </span>
          <button type="button" onClick={() => setActiveModal(due ? { type: 'pay-card' } : { type: 'manage-card', cardId: card.id })}>
            {due ? t.payNow : uiText[lang].manage}
          </button>
        </div>
      )}
    </section>
  )
}

export default function Mobile({ previewOnly = false }: { previewOnly?: boolean }) {
  const dashboard = useDashboard()
  const { opening, busy } = useOpening(motionAllowed && !previewOnly)
  return (
    <DashboardContext value={busy ? { ...dashboard, dataState: 'loading' } : dashboard}>
      <MobileScreen previewOnly={previewOnly} opening={opening} />
    </DashboardContext>
  )
}

function MobileScreen({ previewOnly, opening }: { previewOnly: boolean; opening: boolean }) {
  const { brand, navTab, setNavTab, setActiveModal, lang, hidden, dataState } = useDashboard()
  const [payee, setPayee] = useState(0)
  const root = useRef<HTMLDivElement>(null)
  const motion = motionAllowed && !previewOnly
  const home = navTab === 'home'
  const bar = useRef<HTMLElement>(null)
  useTabScrub(bar, motion, (i) => setNavTab(tabs[i].id))
  useWalletHeader(root, navTab, motion, `${lang}-${brand}-${hidden}-${dataState}`)

  return (
    <MotionContext value={motion}>
    <div ref={root} className={`mobile${motion ? ' has-motion' : ''}`} data-brand={brand}>
      {opening && <Launch />}
      <StatusBar />
      <div className="mobile-scroll">
        {!previewOnly && !motion && <StickySummary watch=".balance-value" />}
        {(home || !motion) && (
        <header className="mobile-header">
          <div className="mobile-top">
            <Logo height={36} />
            <NotificationBell size={24} />
            <button
              className="avatar-btn"
              onClick={() => setActiveModal({ type: 'profile' })}
              aria-label={uiText[lang].profileAriaLabel}
            >
              <UserAvatar />
            </button>
          </div>
          <h1>
            <Words text={uiText[lang].greeting(lang === 'ar' ? customer.name.ar : customer.name.en)} play={opening} />
          </h1>
          <SearchField
            placeholder={uiText[lang].searchMobile}
          />
        </header>
        )}
        <div className="o-start" />
        {motion && <WalletBalance onTab={(i) => scrollToSection(root.current, i)} />}
        <div className={motion ? (home ? 'o-home-in' : 'b-sub') : undefined} key={navTab}>
        {navTab === 'home' ? (
          <>
            {!motion && <BalanceOverview action={uiText[lang].viewDetails} />}
            <QuickActions limit={4} onPick={setPayee} />
            <QuickSendBar onPick={setPayee} />

            <main className="sheet">
              <section className="attention" aria-label="Needs attention">
                <NotificationList limit={2} />
              </section>
              <Reveal spy>
                <SectionHeader
                  title={uiText[lang].accounts}
                  action={uiText[lang].viewAll}
                  onAction={() => setNavTab('accounts')}
                />
                <AccountList />
              </Reveal>
              <Reveal spy>
                <SectionHeader
                  title={uiText[lang].cards}
                  action={uiText[lang].viewAll}
                  onAction={() => setNavTab('cards')}
                />
                <CardList />
              </Reveal>
              <Reveal spy>
                <SectionHeader
                  title={uiText[lang].recentTransactions}
                  action={uiText[lang].viewAll}
                  onAction={() => setNavTab('accounts')}
                />
                <TransactionList limit={6} onRepeat={motion ? setPayee : undefined} />
              </Reveal>
            </main>
            <Reveal className="on-page" spy>
              <SectionHeader
                title={uiText[lang].offersForYou}
                action={uiText[lang].viewAll}
                onAction={() => setNavTab('offers')}
              />
              <OfferCard />
              <MoreOffers />
            </Reveal>
            <Reveal className="on-page">
              <SectionHeader title={uiText[lang].wealthAndServices} />
              <WealthServices />
            </Reveal>
          </>
        ) : navTab === 'wealth' ? (
          <WealthSubScreen />
        ) : navTab === 'transfer' ? (
          <BoldTransfer payee={payee} onPayee={setPayee} />
        ) : navTab === 'services' ? (
          <ServicesSubScreen />
        ) : navTab === 'offers' ? (
          <OffersSubScreen />
        ) : navTab === 'cards' ? (
          <CardsSubScreen />
        ) : (
          <AccountsSubScreen />
        )}
        </div>
      </div>

      <div className="mobile-dock-wrap" data-away={navTab === 'transfer' || undefined}>
        <nav ref={bar} className="tab-bar" aria-label="Main" style={{ ['--i' as string]: Math.max(0, tabs.findIndex((tab) => tab.id === navTab)) }}>
          {tabs.map((tab) => {
            const isCurrent = navTab === tab.id || (tab.id === 'home' && (navTab === 'accounts' || navTab === 'cards'))
            return (
              <button
                key={tab.id}
                aria-current={isCurrent ? 'page' : undefined}
                onClick={() => setNavTab(tab.id)}
              >
                <span className="tab-pill">
                  <Icon name={tab.icon} size={20} />
                </span>
                <span>{lang === 'ar' ? tab.labelAr : tab.label}</span>
              </button>
            )
          })}
        </nav>
        <i className="home-indicator" />
      </div>

      {!previewOnly && <DashboardModal />}
      {!previewOnly && <IslandToast />}
    </div>
    </MotionContext>
  )
}
