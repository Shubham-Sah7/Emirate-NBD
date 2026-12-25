import { useState } from 'react'
import {
  Amount,
  EmptyStateNotice,
  Icon,
  Logo,
  NotificationBell,
  NotificationList,
  SearchField,
  SkeletonRows,
  ToastBanner,
  TransactionStatus,
  TransactionTable,
} from './components'
import { useDashboard, type NavDestination } from './DashboardStateContext'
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
    payees: ['Sara', 'DEWA', 'Omar'],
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
    payees: ['سارة', 'ديوا', 'عمر'],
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
          <Amount value={dataState === 'empty' ? 0 : totalBalance} />
        </div>
      )}
    </div>
  )
}

function HeroActions() {
  const { lang, setNavTab } = useDashboard()
  return (
    <div className="b-actions">
      <button type="button" className="is-main" onClick={() => setNavTab('transfer')}>
        <Icon name="swap_horiz" size={24} />
        {copy[lang].transfer}
      </button>
      <button type="button" onClick={() => setNavTab('transfer')}>
        <Icon name="receipt_long" size={24} />
        {copy[lang].payBills}
      </button>
    </div>
  )
}

function HeroStats() {
  const { lang, cards, dataState } = useDashboard()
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
  const credit = cards.find((c) => c.kind === 'credit')
  if (!credit || credit.amount <= 0 || dataState !== 'ready') return null
  return (
    <section className="b-due">
      <div>
        <span>{copy[lang].due}</span>
        <Amount value={credit.amount} />
      </div>
      <button type="button" onClick={() => setActiveModal({ type: 'pay-card' })}>
        {copy[lang].payNow}
      </button>
    </section>
  )
}

function Accounts() {
  const { accounts, brand, lang, dataState, setNavTab } = useDashboard()
  if (dataState === 'loading') return <div className="b-panel"><SkeletonRows rows={2} /></div>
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
              <dd><Amount value={month.inVal} /></dd>
            </div>
            <div>
              <dt><i />{copy[lang].moneyOut}</dt>
              <dd><Amount value={month.outVal} /></dd>
            </div>
          </dl>
          <div className="b-bars">
            {cashFlowMonths.map((m, i) => (
              <button key={m.month.en} type="button" aria-pressed={i === selected} onClick={() => setSelected(i)}>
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

function SendAgain() {
  const { lang, setNavTab } = useDashboard()
  return (
    <section className="b-send">
      <Heading title={uiText[lang].sendAgain} />
      <div>
        {beneficiaries.map((b, i) => (
          <button key={b.id} type="button" onClick={() => setNavTab('transfer')}>
            <span>{copy[lang].payees[i].slice(0, 1)}</span>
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
  const { lang, setNavTab } = useDashboard()
  return (
    <button type="button" className="b-avatar" onClick={() => setNavTab('accounts')} aria-label={uiText[lang].accounts}>
      {lang === 'ar' ? customer.name.ar.slice(0, 1) : customer.initial}
    </button>
  )
}

export function BoldMobile({ previewOnly = false }: { previewOnly?: boolean }) {
  const { brand, lang, navTab, setNavTab } = useDashboard()
  const [search, setSearch] = useState(false)
  const home = navTab === 'home'
  return (
    <div className="mobile bold" data-brand={brand}>
      <StatusBar />
      <div className="mobile-scroll">
        <header className="b-hero">
          <div className="b-top">
            <Logo height={36} />
            <SearchToggle open={search} onToggle={() => setSearch(!search)} />
            <NotificationBell />
            <Avatar />
          </div>
          {search && <SearchField placeholder={uiText[lang].searchMobile} />}
          {home && (
            <>
              <p className="b-greeting">{uiText[lang].greeting(customer.name[lang])}</p>
              <Balance />
              <HeroActions />
              <HeroStats />
            </>
          )}
        </header>
        {home ? (
          <main className="b-stack">
            <DueBanner />
            <section>
              <Heading title={uiText[lang].accounts} target="accounts" />
              <Accounts />
            </section>
            <section>
              <Heading title={uiText[lang].cards} target="cards" />
              <Cards />
            </section>
            <SendAgain />
            <CashFlow />
            <section className="b-panel">
              <Heading title={copy[lang].transactions} target="accounts" />
              <Activity />
            </section>
            <Offer />
            <section>
              <Heading title={copy[lang].wealth} />
              <ServiceTiles />
            </section>
          </main>
        ) : (
          <div className="b-sub"><SubScreen /></div>
        )}
      </div>
      <nav className="b-dock" aria-label="Main">
        {destinations.filter((d) => d.dock).map((d) => {
          const current = navTab === d.id || (d.id === 'home' && (navTab === 'accounts' || navTab === 'cards'))
          return (
            <button key={d.id} type="button" aria-label={d[lang]} aria-current={current ? 'page' : undefined} onClick={() => setNavTab(d.id)}>
              <Icon name={d.icon} size={24} />
              {current && <span>{d.id === 'transfer' ? copy[lang].transfer : d[lang]}</span>}
            </button>
          )
        })}
      </nav>
      {!previewOnly && <DashboardModal />}
      {!previewOnly && <ToastBanner />}
    </div>
  )
}

export function BoldDesktop({ previewOnly = false }: { previewOnly?: boolean }) {
  const { brand, lang, navTab, setNavTab, setActiveModal, showToast } = useDashboard()
  const [search, setSearch] = useState(false)
  const home = navTab === 'home'
  return (
    <div className="desktop bold" data-brand={brand}>
      <header className={`b-hero${home ? '' : ' is-short'}`}>
        <div className="b-top">
          <Logo height={44} />
          <nav className="b-nav" aria-label="Main">
            {destinations.map((d) => (
              <button key={d.id} type="button" aria-current={navTab === d.id ? 'page' : undefined} onClick={() => setNavTab(d.id)}>
                {d[lang]}
              </button>
            ))}
          </nav>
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
              <HeroActions />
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
            <SendAgain />
          </div>
          <Offer />
          <section className="b-side">
            <ServiceTiles />
          </section>
        </main>
      ) : (
        <div className="b-sub"><SubScreen /></div>
      )}
      {!previewOnly && <DashboardModal />}
      {!previewOnly && <ToastBanner desktop />}
    </div>
  )
}
