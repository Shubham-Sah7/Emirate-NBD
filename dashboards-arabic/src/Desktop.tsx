import {
  AccountList, Amount, BalanceOverview, CardList, Icon, LanguageButton, Logo, MoreOffers, NotificationButton, NotificationList,
  OfferCard, QuickActions, SearchField, SectionHeader, TransactionPanel, useDashboard, WealthServices,
} from './components'
import { accounts, icons } from './content'

export default function Desktop() {
  const { brand, t } = useDashboard()
  return (
    <div className="desktop">
      <header className="desktop-header">
        <div className="desktop-top">
          <Logo height={42} />
          <SearchField placeholder={t.search} />
          <div className="desktop-tools">
            <LanguageButton />
            <NotificationButton />
            <button className="icon-button" aria-label={t.settings}><Icon name="settings" /></button>
            <button className="profile"><span className="avatar"><img src="/avatar.jpg?v=2" alt="" /></span>{t.customer}</button>
            <button className="logout"><Icon name="logout" size={22} />{t.logout}</button>
          </div>
        </div>
        <nav className="desktop-nav" aria-label={t.mainNav}>
          {t.destinations.map((label, i) => (
            <a key={label} href="#top" aria-current={i === 0 ? 'page' : undefined}>{label}</a>
          ))}
        </nav>
      </header>

      <div className="desktop-body">
        <div className="desktop-greeting">
          <h1>{t.greeting}</h1>
          <p>{t.date}{brand === 'ei' && <><i className="dot">|</i>{t.hijri}</>}</p>
        </div>
        <div className="desktop-grid">
          <main>
            <BalanceOverview action={t.allAccounts}>
              <dl className="balance-summary">
                {accounts.map((account, i) => (
                  <div key={account.number}><dt>{t.accountItems[i].name}</dt><dd><Amount value={account.balance} /></dd></div>
                ))}
              </dl>
            </BalanceOverview>
            <QuickActions labels={t.quickDesktop} names={icons.quickDesktop} />
            <div className="panel split">
              <section><SectionHeader title={t.accounts} action={t.viewAll} /><AccountList /></section>
              <section><SectionHeader title={t.cards} action={t.viewAll} /><CardList /></section>
            </div>
            <TransactionPanel />
          </main>
          <aside>
            <section className="panel"><SectionHeader title={t.alerts} action={t.viewAll} /><NotificationList /></section>
            <section><SectionHeader title={t.offers} action={t.viewAll} /><OfferCard /><MoreOffers /></section>
            <section><SectionHeader title={t.wealthServices} /><WealthServices /></section>
          </aside>
        </div>
      </div>
    </div>
  )
}
