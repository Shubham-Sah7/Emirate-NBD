import { useEffect, useRef, useState } from 'react'
import {
  Amount,
  EmptyStateNotice,
  Icon,
  Logo,
  NotificationBell,
  NotificationList,
  SearchField,
  SkeletonRows,
  TransactionStatus,
  TransactionTable,
} from './components'
import { BoldTransfer, Launch } from './BoldFlow'
import { BalanceBar, DeskTransfer, GlideNav, useDeskMotion, usePayee } from './DeskMotion'
import { DashboardContext, useDashboard, type NavDestination } from './DashboardStateContext'
import { IslandToast } from './Details'
import {
  beneficiaries,
  cashFlowMonths,
  customer,
  initialOffers,
  initialTransactions,
  uiText,
  wealthServiceLinks,
  type CardItem,
} from './data'
import { StatusBar } from './Mobile'
import { MotionContext, motionAllowed, Reveal, Roll, scrollToSection, StickySummary, useCollapsingHero, useOpening } from './motion'
import {
  AccountsSubScreen,
  CardsSubScreen,
  DashboardModal,
  OffersSubScreen,
  ServicesSubScreen,
  TransferSubScreen,
  WealthSubScreen,
} from './SubScreens'
import './bold.css'

/* The Bold option: same data, state and brand tokens as the original, louder layout. */

const copy = {
  en: {
    transfer: 'Transfer',
    payBills: 'Pay bills',
    payNow: 'Pay now',
    due: 'Card payment due 5 Jan',
    transactions: 'Recent transactions',
    wealth: 'Wealth and services',
    moneyIn: 'Money in',
    moneyOut: 'Money out',
    inDec: 'December in',
    outDec: 'December out',
    creditLeft: 'Card credit left',
    limit: 'Limit',
    byCategory: 'Where December went',
    search: 'Search',
    close: 'Close search',
    show: 'Show balances',
    hide: 'Hide balances',
    offerRest: 'cashback on winter travel',
    dismiss: 'Hide this offer',
    payees: ['Sara', 'DEWA', 'Omar', 'Rahul', 'Arjun'],
    paid: 'Card paid',
    toTop: 'Back to top',
    docked: 'Total balance, AED',
    spy: ['Accounts', 'Cards', 'Spending', 'Activity'],
  },
  ar: {
    transfer: 'تحويل',
    payBills: 'دفع الفواتير',
    payNow: 'ادفع الآن',
    due: 'دفعة البطاقة مستحقة 5 يناير',
    transactions: 'آخر المعاملات',
    wealth: 'الثروات والخدمات',
    moneyIn: 'الوارد',
    moneyOut: 'الصادر',
    inDec: 'الوارد هذا الشهر',
    outDec: 'الصادر هذا الشهر',
    creditLeft: 'الائتمان المتاح',
    limit: 'الحد',
    byCategory: 'مصروفات ديسمبر حسب الفئة',
    search: 'بحث',
    close: 'إغلاق البحث',
    show: 'إظهار الأرصدة',
    hide: 'إخفاء الأرصدة',
    offerRest: 'استرداد نقدي على سفر الشتاء',
    dismiss: 'إخفاء هذا العرض',
    payees: ['سارة', 'ديوا', 'عمر', 'راهول', 'أرجون'],
    paid: 'تم سداد البطاقة',
    toTop: 'العودة إلى الأعلى',
    docked: 'إجمالي الرصيد بالدرهم',
    spy: ['الحسابات', 'البطاقات', 'المصروفات', 'المعاملات'],
  },
} as const

const destinations: { id: NavDestination; en: string; ar: string; icon: string; dock: boolean }[] = [
  { id: 'home', en: 'Home', ar: 'الرئيسية', icon: 'home', dock: true },
  { id: 'accounts', en: 'Accounts', ar: 'الحسابات', icon: 'savings', dock: false },
  { id: 'cards', en: 'Cards', ar: 'البطاقات', icon: 'credit_card', dock: false },
  { id: 'transfer', en: 'Transfer & Pay', ar: 'التحويل والدفع', icon: 'swap_horiz', dock: true },
  { id: 'wealth', en: 'Wealth', ar: 'الثروات', icon: 'bar_chart', dock: true },
  { id: 'services', en: 'Services', ar: 'الخدمات', icon: 'room_service', dock: true },
  { id: 'offers', en: 'Offers', ar: 'العروض', icon: 'sell', dock: true },
]

function Heading({ title, target }: { title: string; target?: NavDestination }) {
  const { lang, setNavTab } = useDashboard()
  return (
    <div className="b-heading">
      <h2>{title}</h2>
      {target && (
        <button type="button" onClick={() => setNavTab(target)} aria-label={`${uiText[lang].viewAll}: ${title}`}>
          <Icon name="arrow_forward" size={22} />
        </button>
      )}
    </div>
  )
}

function Balance() {
  const { lang, hidden, toggleHidden, totalBalance, dataState } = useDashboard()
  return (
    <div className="b-balance">
      <div className="b-balance-label">
        <span>{uiText[lang].totalAvailable}</span>
        <button type="button" onClick={toggleHidden} aria-label={hidden ? copy[lang].show : copy[lang].hide}>
          <Icon name={hidden ? 'visibility_off' : 'visibility'} size={22} />
        </button>
      </div>
      {dataState === 'loading' ? (
        <div className="b-balance-skeleton" />
      ) : (
        <div className={`b-balance-value${hidden ? ' is-hidden' : ''}`}>
          <Roll value={dataState === 'empty' ? 0 : totalBalance} />
        </div>
      )}
    </div>
  )
}

function HeroActions({ onPick }: { onPick?: (payee: number) => void }) {
  const { lang, setNavTab } = useDashboard()
  return (
    <div className="b-actions">
      <button type="button" className="is-main" onClick={() => setNavTab('transfer')}>
        <Icon name="swap_horiz" size={24} />
        {copy[lang].transfer}
      </button>
      <button type="button" onClick={() => { onPick?.(1); setNavTab('transfer') }}>
        <Icon name="receipt_long" size={24} />
        {copy[lang].payBills}
      </button>
    </div>
  )
}

function HeroStats() {
  const { lang, cards, dataState } = useDashboard()
  if (dataState === 'loading') return <div className="b-stats is-loading" style={{ height: 72 }} />
  if (dataState !== 'ready') return null
  const month = cashFlowMonths[cashFlowMonths.length - 1]
  const credit = cards.find((c) => c.kind === 'credit')
  const stats = [
    { label: copy[lang].inDec, value: month.inVal },
    { label: copy[lang].outDec, value: month.outVal },
    { label: copy[lang].creditLeft, value: Math.max(0, (credit?.creditLimit ?? 0) - (credit?.amount ?? 0)) },
  ]
  return (
    <dl className="b-stats">
      {stats.map((item) => (
        <div key={item.label}>
          <dt>{item.label}</dt>
          <dd><Amount value={item.value} /></dd>
        </div>
      ))}
    </dl>
  )
}

/* December's completed and pending spending. It adds up to the month's money out. */
const spending = initialTransactions
  .filter((t) => t.amount < 0 && t.status !== 'Declined')
  .map((t) => ({ category: t.category, icon: t.icon, amount: -t.amount }))
  .sort((a, b) => b.amount - a.amount)

function Categories() {
  const { lang } = useDashboard()
  return (
    <div className="b-categories">
      <h3>{copy[lang].byCategory}</h3>
      <ul>
        {spending.map((item) => (
          <li key={item.category.en}>
            <Icon name={item.icon} size={24} />
            <span>{item.category[lang]}</span>
            <Amount value={item.amount} />
            <i><i style={{ width: `${(item.amount / spending[0].amount) * 100}%` }} /></i>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Activity() {
  const { transactions, lang, dataState, setActiveModal } = useDashboard()
  if (dataState === 'loading') return <SkeletonRows rows={3} />
  if (dataState === 'empty') return <EmptyStateNotice message={uiText[lang].emptyTransactions} />
  return (
    <ul className="b-activity">
      {transactions.slice(0, 6).map((t) => (
        <li key={t.id}>
          <button type="button" onClick={() => setActiveModal({ type: 'transaction', tx: t })}>
            <span className="tile"><Icon name={t.icon} /></span>
            <span className="b-activity-name">
              <b>{lang === 'ar' && t.partyAr ? t.partyAr : t.party}</b>
              <span>{t.category[lang]} · {t.date[lang]}</span>
            </span>
            <span className="b-activity-end">
              <Amount value={t.amount} signed declined={t.status === 'Declined'} />
              {t.status !== 'Completed' && <TransactionStatus status={t.status} />}
            </span>
          </button>
        </li>
      ))}
    </ul>
  )
}

function DueBanner() {
  const { lang, cards, dataState, setActiveModal } = useDashboard()
  const amount = cards.find((c) => c.kind === 'credit')?.amount ?? 0
  const [folded, setFolded] = useState(amount <= 0)
  useEffect(() => {
    if (amount > 0) return
    const id = window.setTimeout(() => setFolded(true), 2400)
    return () => window.clearTimeout(id)
  }, [amount])
  if (dataState === 'loading') return <div className="b-ghost" style={{ height: 106 }} />
  if (dataState !== 'ready') return null
  return (
    <div className={`b-due-wrap${folded && amount <= 0 ? ' is-gone' : ''}`}>
      <div>
        {amount > 0 ? (
          <section className="b-due">
            <div>
              <span>{copy[lang].due}</span>
              <Amount value={amount} />
            </div>
            <button type="button" onClick={() => setActiveModal({ type: 'pay-card' })}>
              {copy[lang].payNow}
            </button>
          </section>
        ) : (
          <div className="b-paid" role="status">
            <svg viewBox="0 0 40 40" aria-hidden="true">
              <circle cx="20" cy="20" r="17" pathLength="1" />
              <path d="m12.500 20.500 5 5 10-11" pathLength="1" />
            </svg>
            {copy[lang].paid}
          </div>
        )}
      </div>
    </div>
  )
}

/** The credit card, kept in reach under the header after the full card has scrolled away. */
function PinnedCard() {
  const { cards, lang, dataState, setActiveModal } = useDashboard()
  const card = cards.find((c) => c.kind === 'credit')
  if (!card || dataState !== 'ready') return null
  const due = card.amount > 0
  return (
    <div className="b-pocket">
      <span className="b-pocket-copy">
        {due ? card.label[lang] : copy[lang].creditLeft} <bdi dir="ltr">{card.number}</bdi>
        <Amount value={due ? card.amount : (card.creditLimit ?? 0)} />
      </span>
      <button type="button" onClick={() => setActiveModal(due ? { type: 'pay-card' } : { type: 'manage-card', cardId: card.id })}>
        {due ? copy[lang].payNow : uiText[lang].manage}
      </button>
    </div>
  )
}

function Accounts() {
  const { accounts, brand, lang, dataState, setNavTab } = useDashboard()
  if (dataState === 'loading') return <div className="b-accounts"><div className="b-ghost" style={{ height: 176 }} /><div className="b-ghost" style={{ height: 176 }} /></div>
  if (dataState === 'empty') return <div className="b-panel"><EmptyStateNotice message={uiText[lang].emptyAccounts} /></div>
  return (
    <div className="b-accounts">
      {accounts.map((a) => (
        <button key={a.id} type="button" onClick={() => setNavTab('accounts')}>
          <span className="b-account-top">
            <Icon name={a.icon} size={26} />
            <bdi dir="ltr">{a.number}</bdi>
          </span>
          <span className="b-account-name">{lang === 'ar' ? a.nameAr[brand] : a.name[brand]}</span>
          <Amount value={a.balance} />
        </button>
      ))}
    </div>
  )
}

function CardFace({ card }: { card: CardItem }) {
  const { brand, lang, setActiveModal } = useDashboard()
  return (
    <button
      type="button"
      className={`b-card is-${card.kind}${card.frozen ? ' is-frozen' : ''}`}
      onClick={() => setActiveModal({ type: 'manage-card', cardId: card.id })}
    >
      <span className="b-card-top">
        <b>{lang === 'ar' ? card.nameAr[brand] : card.name[brand]}</b>
        <bdi dir="ltr">{card.number}</bdi>
      </span>
      {card.creditLimit && (
        <span className="b-usage">
          <i><i style={{ width: `${Math.min(100, (card.amount / card.creditLimit) * 100)}%` }} /></i>
          <span>{copy[lang].limit} <Amount value={card.creditLimit} /></span>
        </span>
      )}
      <span className="b-card-bottom">
        <span>
          {card.frozen ? uiText[lang].frozen : `${card.label[lang]} · ${card.detail[brand][lang]}`}
          <Amount value={card.amount} />
        </span>
        <i>VISA</i>
      </span>
    </button>
  )
}

function Cards() {
  const { cards, lang, dataState } = useDashboard()
  if (dataState === 'loading') return <div className="b-panel"><SkeletonRows rows={2} /></div>
  if (dataState === 'empty') return <div className="b-panel"><EmptyStateNotice message={uiText[lang].emptyCards} /></div>
  const debit = cards.filter((c) => c.kind === 'debit')
  const credit = cards.filter((c) => c.kind === 'credit')
  return (
    <div className="b-cards">
      {[...debit, ...credit].map((c) => (
        <CardFace key={c.id} card={c} />
      ))}
    </div>
  )
}

function CashFlow() {
  const { lang, dataState } = useDashboard()
  const [selected, setSelected] = useState(cashFlowMonths.length - 1)
  const max = Math.max(...cashFlowMonths.map((m) => m.inVal))
  const month = cashFlowMonths[selected]
  return (
    <section className="b-panel b-flow">
      <Heading title={uiText[lang].cashFlow} />
      {dataState !== 'ready' ? (
        dataState === 'loading' ? <SkeletonRows rows={3} /> : <EmptyStateNotice message={uiText[lang].emptyTransactions} />
      ) : (
        <div className="b-flow-body">
          <div className="b-flow-chart">
          <dl>
            <div>
              <dt><i className="is-in" />{copy[lang].moneyIn}</dt>
              <dd><Roll value={month.inVal} /></dd>
            </div>
            <div>
              <dt><i />{copy[lang].moneyOut}</dt>
              <dd><Roll value={month.outVal} /></dd>
            </div>
          </dl>
          <div className="b-bars">
            {cashFlowMonths.map((m, i) => (
              <button key={m.month.en} type="button" aria-pressed={i === selected} onClick={() => setSelected(i)} onPointerEnter={(e) => e.pointerType === 'mouse' && setSelected(i)}>
                <span className="b-bar" style={{ height: `${(m.inVal / max) * 100}%` }}>
                  <span style={{ height: `${(m.outVal / m.inVal) * 100}%` }} />
                </span>
                {m.month[lang]}
              </button>
            ))}
          </div>
          </div>
          <Categories />
        </div>
      )}
    </section>
  )
}

function SendAgain({ onPick }: { onPick?: (payee: number) => void }) {
  const { lang, setNavTab } = useDashboard()
  return (
    <section className="b-send">
      <Heading title={uiText[lang].sendAgain} />
      <div>
        {beneficiaries.map((b, i) => (
          <button key={b.id} type="button" onClick={() => { onPick?.(i); setNavTab('transfer') }}>
            <span><img src={b.avatar} alt="" /></span>
            {copy[lang].payees[i]}
          </button>
        ))}
        <button type="button" className="is-new" onClick={() => setNavTab('transfer')}>
          <span><Icon name="person_add" size={24} /></span>
          {uiText[lang].newPayeeShort}
        </button>
      </div>
    </section>
  )
}

function Offer() {
  const { brand, lang, offerDismissed, dismissOffer, restoreOffer, setNavTab } = useDashboard()
  if (offerDismissed) {
    return (
      <div className="b-offer-hidden">
        {uiText[lang].travelOfferHidden}
        <button type="button" onClick={restoreOffer}>{uiText[lang].restoreOffer}</button>
      </div>
    )
  }
  return (
    <section className="b-offer">
      <button type="button" className="b-offer-main" onClick={() => setNavTab('offers')}>
        <span className="b-offer-copy">
          <strong dir="ltr">10%</strong>
          <b>{copy[lang].offerRest}</b>
          <span>{initialOffers.main.detail[brand][lang]}</span>
        </span>
        <img src={`/brand/${brand}-offer.jpg`} alt="" />
      </button>
      <button type="button" className="b-offer-close" onClick={dismissOffer} aria-label={copy[lang].dismiss}>✕</button>
    </section>
  )
}

function ServiceTiles() {
  const { brand, lang, setNavTab } = useDashboard()
  return (
    <div className="b-services">
      {wealthServiceLinks[brand][lang].map((s, i) => (
        <button key={s.title} type="button" onClick={() => setNavTab(i === 0 ? 'wealth' : 'services')}>
          <Icon name={s.icon} size={28} />
          <b>{s.title}</b>
        </button>
      ))}
    </div>
  )
}

function SubScreen() {
  const { navTab } = useDashboard()
  if (navTab === 'wealth') return <WealthSubScreen />
  if (navTab === 'transfer') return <TransferSubScreen />
  if (navTab === 'services') return <ServicesSubScreen />
  if (navTab === 'offers') return <OffersSubScreen />
  if (navTab === 'cards') return <CardsSubScreen />
  return <AccountsSubScreen />
}

function SearchToggle({ open, onToggle }: { open: boolean; onToggle: () => void }) {
  const { lang } = useDashboard()
  return (
    <button
      type="button"
      className="icon-button"
      aria-expanded={open}
      aria-label={open ? copy[lang].close : copy[lang].search}
      onClick={onToggle}
    >
      <Icon name="search" size={24} />
    </button>
  )
}

function Avatar() {
  const { lang, setActiveModal } = useDashboard()
  return (
    <button
      type="button"
      className="b-avatar"
      onClick={() => setActiveModal({ type: 'profile' })}
      aria-label={uiText[lang].profileAriaLabel}
    >
      <img src="/avatar.jpg?v=2" alt="" />
    </button>
  )
}

/** Opens with the brand, shows the loading state, then the dashboard. */
export function BoldMobile({ previewOnly = false }: { previewOnly?: boolean }) {
  const dashboard = useDashboard()
  const motion = motionAllowed && !previewOnly
  const { opening, busy } = useOpening(motion)
  return (
    <DashboardContext value={busy ? { ...dashboard, dataState: 'loading' } : dashboard}>
      <BoldMobileScreen previewOnly={previewOnly} opening={opening} />
    </DashboardContext>
  )
}

function BoldMobileScreen({ previewOnly, opening }: { previewOnly: boolean; opening: boolean }) {
  const { brand, lang, navTab, setNavTab, hidden, dataState } = useDashboard()
  const [search, setSearch] = useState(false)
  const [payee, setPayee] = useState(0)
  const root = useRef<HTMLDivElement>(null)
  const home = navTab === 'home'
  const motion = motionAllowed && !previewOnly
  useCollapsingHero(root, home, motion, `${navTab}-${lang}-${brand}-${hidden}-${dataState}-${search}`)
  const tabs = destinations.filter((d) => d.dock)
  const activeTab = navTab === 'accounts' || navTab === 'cards' ? 'home' : navTab
  return (
    <MotionContext value={motion}>
      <div ref={root} className={`mobile bold${motion ? ' has-motion' : ''}`} data-brand={brand}>
        {opening && <Launch />}
        <StatusBar />
        <div className="mobile-scroll">
          <div className="b-hero-start" />
          <header className="b-hero">
            {motion && <div className="b-hero-bg" />}
            <div className="b-top">
              <Logo height={36} />
              <SearchToggle open={search} onToggle={() => setSearch(!search)} />
              <NotificationBell />
              <Avatar />
            </div>
            {search && <SearchField placeholder={uiText[lang].searchMobile} />}
            {(home || motion) && (
              <>
                <p className="b-greeting">{uiText[lang].greeting(customer.name[lang])}</p>
                <Balance />
                <HeroActions onPick={setPayee} />
                <HeroStats />
              </>
            )}
            {motion && (
              <>
                {!search && <PinnedCard />}
                <button type="button" className="b-docked" aria-label={copy[lang].toTop} onClick={() => (home ? scrollToSection(root.current, -1) : setNavTab('home'))}>
                  {copy[lang].docked}
                </button>
                <nav className="b-spy" aria-label={uiText[lang].accounts} hidden={search}>
                  {copy[lang].spy.map((label, i) => (
                    <button key={label} type="button" onClick={() => scrollToSection(root.current, i)}>{label}</button>
                  ))}
                </nav>
              </>
            )}
          </header>
          {home ? (
            <main className="b-stack">
              <DueBanner />
              <Reveal spy>
                <Heading title={uiText[lang].accounts} target="accounts" />
                <Accounts />
              </Reveal>
              <Reveal spy>
                <Heading title={uiText[lang].cards} target="cards" />
                <Cards />
              </Reveal>
              <Reveal><SendAgain onPick={setPayee} /></Reveal>
              <Reveal spy><CashFlow /></Reveal>
              <Reveal className="b-panel" spy>
                <Heading title={copy[lang].transactions} target="accounts" />
                <Activity />
              </Reveal>
              <Reveal><Offer /></Reveal>
              <Reveal>
                <Heading title={copy[lang].wealth} />
                <ServiceTiles />
              </Reveal>
            </main>
          ) : (
            <div className="b-sub" key={navTab}>
              {navTab === 'transfer' ? <BoldTransfer payee={payee} onPayee={setPayee} /> : <SubScreen />}
            </div>
          )}
        </div>
        <nav className="b-dock" data-away={navTab === 'transfer' || undefined} aria-label="Main">
          <div className="b-dock-row" style={{ ['--i' as string]: tabs.findIndex((d) => d.id === activeTab) }}>
            {tabs.map((d) => (
              <button key={d.id} type="button" aria-label={d[lang]} aria-current={d.id === activeTab ? 'page' : undefined} onClick={() => setNavTab(d.id)}>
                <Icon name={d.icon} size={24} />
                <span>{d.id === 'transfer' ? copy[lang].transfer : d[lang]}</span>
              </button>
            ))}
          </div>
        </nav>
        {!previewOnly && <DashboardModal />}
        {!previewOnly && <IslandToast />}
      </div>
    </MotionContext>
  )
}

const BLOCKS = '.b-grid > *'

export function BoldDesktop({ previewOnly = false }: { previewOnly?: boolean }) {
  const dashboard = useDashboard()
  const { opening, busy } = useOpening(motionAllowed && !previewOnly)
  return (
    <DashboardContext value={busy ? { ...dashboard, dataState: 'loading' } : dashboard}>
      <BoldDesktopScreen previewOnly={previewOnly} opening={opening} />
    </DashboardContext>
  )
}

function BoldDesktopScreen({ previewOnly, opening }: { previewOnly: boolean; opening: boolean }) {
  const root = useRef<HTMLDivElement>(null)
  const [payee, setPayee] = usePayee()
  const motion = motionAllowed && !previewOnly
  const { brand, lang, navTab, setNavTab, setActiveModal, showToast, dataState } = useDashboard()
  const [search, setSearch] = useState(false)
  const home = navTab === 'home'
  useDeskMotion(root, motion, BLOCKS, `${navTab}-${dataState}`, () => setSearch(true))
  return (
    <MotionContext value={motion}>
    <div ref={root} className={`desktop bold${motion ? ' is-alive' : ''}`} data-brand={brand}>
      {opening && <Launch />}
      {!previewOnly && !motion && <StickySummary watch=".b-balance-value" />}
      {motion && (
        <BalanceBar
          from=".b-balance-value .amount"
          sections={[
            { label: uiText[lang].cashFlow, target: '.b-flow' },
            { label: copy[lang].spy[3], target: '.b-table' },
            { label: uiText[lang].offersForYou, target: '.b-offer, .b-offer-hidden' },
          ]}
        />
      )}
      <header className={`b-hero${home ? '' : ' is-short'}`}>
        <div className="b-top">
          <Logo height={44} />
          <GlideNav className="b-nav" watch={`${navTab}-${lang}-${brand}`}>
            {destinations.map((d) => (
              <button key={d.id} type="button" aria-current={navTab === d.id ? 'page' : undefined} onClick={() => setNavTab(d.id)}>
                {d[lang]}
              </button>
            ))}
          </GlideNav>
          <div className="b-tools">
            <SearchToggle open={search} onToggle={() => setSearch(!search)} />
            <NotificationBell />
            <button type="button" className="icon-button" aria-label={uiText[lang].customise} onClick={() => setActiveModal({ type: 'customize-actions' })}>
              <Icon name="settings" />
            </button>
            <button type="button" className="icon-button b-logout" aria-label={uiText[lang].logout} onClick={() => showToast(uiText[lang].sessionLocked)}>
              <Icon name="logout" />
            </button>
            <Avatar />
          </div>
          {search && <SearchField placeholder={uiText[lang].searchDesktop} />}
        </div>
        {home && (
          <div className="b-hero-body">
            <div>
              <p className="b-greeting">{uiText[lang].greeting(customer.name[lang])}</p>
              <Balance />
              <HeroActions onPick={setPayee} />
              <HeroStats />
            </div>
            <Cards />
          </div>
        )}
      </header>
      {home ? (
        <main className="b-grid">
          <CashFlow />
          <Accounts />
          <section className="b-panel b-table">
            <Heading title={copy[lang].transactions} target="accounts" />
            <TransactionTable />
          </section>
          <div className="b-side">
            <section className="b-panel">
              <Heading title={uiText[lang].messagesAndAlerts} />
              <NotificationList limit={3} />
            </section>
            <SendAgain onPick={setPayee} />
          </div>
          <Offer />
          <section className="b-side">
            <ServiceTiles />
          </section>
        </main>
      ) : (
        <div className="b-sub">{navTab === 'transfer' ? <DeskTransfer payee={payee} onPayee={setPayee} /> : <SubScreen />}</div>
      )}
      {!previewOnly && <DashboardModal />}
      {!previewOnly && <IslandToast />}
    </div>
    </MotionContext>
  )
}
