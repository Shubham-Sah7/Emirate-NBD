import {
  AccountList,
  BalanceOverview,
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
  ToastBanner,
  TransactionList,
  UserAvatar,
  WealthServices,
} from './components'
import { useDashboard, type NavDestination } from './DashboardStateContext'
import { customer, uiText } from './data'
import {
  AccountsSubScreen,
  CardsSubScreen,
  DashboardModal,
  OffersSubScreen,
  ServicesSubScreen,
  TransferSubScreen,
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

export default function Mobile({ previewOnly = false }: { previewOnly?: boolean }) {
  const { brand, navTab, setNavTab, setActiveModal, lang } = useDashboard()

  return (
    <div className="mobile" data-brand={brand}>
      <StatusBar />
      <div className="mobile-scroll">
        <header className="mobile-header">
          <div className="mobile-top">
            <Logo height={36} />
            <NotificationBell size={24} />
            <button
              className="avatar-btn"
              onClick={() => setActiveModal({ type: 'customize-actions' })}
              aria-label="Profile and Quick Action preferences"
            >
              <UserAvatar />
            </button>
          </div>
          <h1>
            {uiText[lang].greeting(lang === 'ar' ? customer.name.ar : customer.name.en)}
          </h1>
          <SearchField
            placeholder={uiText[lang].searchMobile}
          />
        </header>

        {navTab === 'home' ? (
          <>
            <BalanceOverview action={uiText[lang].viewDetails} />
            <QuickActions limit={4} />
            <QuickSendBar />

            <main className="sheet">
              <section className="attention" aria-label="Needs attention">
                <NotificationList limit={2} />
              </section>
              <section>
                <SectionHeader
                  title={uiText[lang].accounts}
                  action={uiText[lang].viewAll}
                  onAction={() => setNavTab('accounts')}
                />
                <AccountList />
              </section>
              <section>
                <SectionHeader
                  title={uiText[lang].cards}
                  action={uiText[lang].viewAll}
                  onAction={() => setNavTab('cards')}
                />
                <CardList />
              </section>
              <section>
                <SectionHeader
                  title={uiText[lang].recentTransactions}
                  action={uiText[lang].viewAll}
                  onAction={() => setNavTab('accounts')}
                />
                <TransactionList limit={6} />
              </section>
            </main>
            <section className="on-page">
              <SectionHeader
                title={uiText[lang].offersForYou}
                action={uiText[lang].viewAll}
                onAction={() => setNavTab('offers')}
              />
              <OfferCard />
              <MoreOffers />
            </section>
            <section className="on-page">
              <SectionHeader title={uiText[lang].wealthAndServices} />
              <WealthServices />
            </section>
          </>
        ) : navTab === 'wealth' ? (
          <WealthSubScreen />
        ) : navTab === 'transfer' ? (
          <TransferSubScreen />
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

      <div className="mobile-dock-wrap">
        <nav className="tab-bar" aria-label="Main">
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
      {!previewOnly && <ToastBanner />}
    </div>
  )
}
