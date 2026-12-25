import {
  AccountList, BalanceOverview, CardList, Icon, LanguageButton, Logo, MoreOffers, NotificationButton, NotificationList,
  OfferCard, QuickActions, SearchField, SectionHeader, TransactionList, useDashboard, WealthServices,
} from './components'
import { icons } from './content'

function StatusBar() {
  return (
    <div className="status-bar" aria-hidden="true">
      <span>9:41</span>
      <span className="status-icons">
        <svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor">
          <rect y="8" width="3" height="4" rx="1" /><rect x="5" y="5.5" width="3" height="6.5" rx="1" />
          <rect x="10" y="3" width="3" height="9" rx="1" /><rect x="15" width="3" height="12" rx="1" />
        </svg>
        <svg width="17" height="12" viewBox="0 0 17 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <path d="M1.5 4.2a10 10 0 0 1 14 0M4.2 7a6.2 6.2 0 0 1 8.6 0" />
          <circle cx="8.5" cy="10" r="1.1" fill="currentColor" stroke="none" />
        </svg>
        <svg width="27" height="13" viewBox="0 0 27 13" fill="currentColor">
          <rect x=".5" y=".5" width="23" height="12" rx="3.8" fill="none" stroke="currentColor" opacity=".4" />
          <rect x="2" y="2" width="20" height="9" rx="2.5" /><path d="M25 4.5v4c.8-.3 1.4-1.1 1.4-2s-.6-1.7-1.4-2Z" opacity=".5" />
        </svg>
      </span>
    </div>
  )
}

export default function Mobile() {
  const { t } = useDashboard()
  return (
    <div className="mobile">
      <StatusBar />
      <div className="mobile-scroll">
        <header className="mobile-header">
          <div className="mobile-top">
            <Logo height={36} />
            <LanguageButton />
            <NotificationButton />
            <button className="avatar" aria-label={t.profile}><img src="/avatar.jpg?v=2" alt="" /></button>
          </div>
          <h1>{t.greeting}</h1>
          <SearchField placeholder={t.searchShort} />
        </header>

        <BalanceOverview action={t.details} />
        <QuickActions labels={t.quickMobile} names={icons.quickMobile} />

        <main className="sheet">
          <section className="attention"><NotificationList limit={1} /></section>
          <section><SectionHeader title={t.accounts} action={t.viewAll} /><AccountList /></section>
          <section><SectionHeader title={t.cards} action={t.viewAll} /><CardList /></section>
          <section><SectionHeader title={t.transactions} action={t.viewAll} /><TransactionList limit={5} /></section>
        </main>
        <section className="on-page"><SectionHeader title={t.offers} action={t.viewAll} /><OfferCard /><MoreOffers /></section>
        <section className="on-page"><SectionHeader title={t.wealthServices} /><WealthServices /></section>
      </div>
      <nav className="tab-bar" aria-label={t.mainNav}>
        {t.tabs.map((label, i) => (
          <button key={label} aria-current={i === 0 ? 'page' : undefined}><span><Icon name={icons.tabs[i]} /></span>{label}</button>
        ))}
        <i className="home-indicator" />
      </nav>
    </div>
  )
}
