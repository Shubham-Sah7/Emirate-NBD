import {
  AccountList,
  Amount,
  BalanceOverview,
  CardList,
  CashFlowCard,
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
  TransactionTable,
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

const destinations: { id: NavDestination; label: string; labelAr: string }[] = [
  { id: 'home', label: 'Overview', labelAr: 'نظرة عامة' },
  { id: 'accounts', label: 'Accounts', labelAr: 'الحسابات' },
  { id: 'cards', label: 'Cards', labelAr: 'البطاقات' },
  { id: 'transfer', label: 'Transfer & Pay', labelAr: 'التحويل والدفع' },
  { id: 'wealth', label: 'Wealth', labelAr: 'الثروة' },
  { id: 'services', label: 'Services', labelAr: 'الخدمات' },
  { id: 'offers', label: 'Offers', labelAr: 'العروض' },
]

export default function Desktop({ previewOnly = false }: { previewOnly?: boolean }) {
  const { brand, navTab, setNavTab, cards, setActiveModal, showToast, lang } = useDashboard()

  const creditCard = cards.find((c) => c.kind === 'credit')
  const availableCredit =
    creditCard && creditCard.creditLimit ? Math.max(0, creditCard.creditLimit - creditCard.amount) : 0

  return (
    <div className="desktop" data-brand={brand}>
      <header className="desktop-header">
        <div className="desktop-top">
          <Logo height={42} />
          <SearchField
            placeholder={uiText[lang].searchDesktop}
          />
          <div className="desktop-tools">
            <NotificationBell />
            <button
              className="icon-button"
              onClick={() => setActiveModal({ type: 'customize-actions' })}
              aria-label="Customise quick actions"
            >
              <Icon name="settings" />
            </button>
            <button className="profile" onClick={() => setNavTab('accounts')}>
              <UserAvatar />
              {lang === 'ar' ? customer.name.ar : customer.name.en}
            </button>
            <button className="logout" onClick={() => showToast(uiText[lang].sessionLocked)}>
              <Icon name="logout" size={22} />
              {uiText[lang].logout}
            </button>
          </div>
        </div>
        <nav className="desktop-nav" aria-label="Main">
          {destinations.map((dest) => (
            <button
              key={dest.id}
              type="button"
              aria-current={navTab === dest.id ? 'page' : undefined}
              onClick={() => setNavTab(dest.id)}
            >
              {lang === 'ar' ? dest.labelAr : dest.label}
            </button>
          ))}
        </nav>
      </header>

      <div className="desktop-body">
        {navTab === 'home' ? (
          <>
            <div className="desktop-greeting">
              <h1>
                {uiText[lang].greeting(lang === 'ar' ? customer.name.ar : customer.name.en)}
              </h1>
              <p>{uiText[lang].dateLabel}</p>
            </div>
            <div className="desktop-grid">
              <main>
                <BalanceOverview action={uiText[lang].viewAllAccounts}>
                  <dl className="balance-summary">
                    <div>
                      <dt>{uiText[lang].cardDueLabel}</dt>
                      <dd>
                        <Amount value={creditCard?.amount ?? 0} />
                      </dd>
                    </div>
                    <div>
                      <dt>{uiText[lang].availCreditLabel}</dt>
                      <dd>
                        <Amount value={availableCredit} />
                      </dd>
                    </div>
                  </dl>
                </BalanceOverview>

                <QuickActions limit={5} />

                <section className="panel">
                  <SectionHeader title={uiText[lang].accounts} action={uiText[lang].viewAll} onAction={() => setNavTab('accounts')} />
                  <AccountList />
                </section>

                <section className="panel">
                  <SectionHeader title={uiText[lang].cards} action={uiText[lang].viewAll} onAction={() => setNavTab('cards')} />
                  <CardList />
                </section>

                <section className="panel">
                  <SectionHeader
                    title={uiText[lang].recentTransactions}
                    action={uiText[lang].viewAll}
                    onAction={() => setNavTab('accounts')}
                  />
                  <TransactionTable />
                </section>
              </main>
              <aside>
                <section className="panel">
                  <SectionHeader
                    title={uiText[lang].messagesAndAlerts}
                    action={uiText[lang].viewAll}
                    onAction={() => setActiveModal({ type: 'notifications' })}
                  />
                  <NotificationList limit={3} />
                </section>
                <CashFlowCard />
                <QuickSendBar />
                <section className="panel panel-links">
                  <SectionHeader title={uiText[lang].wealthAndServices} />
                  <WealthServices />
                </section>
                <section>
                  <SectionHeader title={uiText[lang].offersForYou} action={uiText[lang].viewAll} onAction={() => setNavTab('offers')} />
                  <OfferCard />
                  <MoreOffers />
                </section>
              </aside>
            </div>
          </>
        ) : (
          <div className="desktop-subscreen-wrap">
            {navTab === 'wealth' && <WealthSubScreen />}
            {navTab === 'transfer' && <TransferSubScreen />}
            {navTab === 'services' && <ServicesSubScreen />}
            {navTab === 'offers' && <OffersSubScreen />}
            {navTab === 'cards' && <CardsSubScreen />}
            {navTab === 'accounts' && <AccountsSubScreen />}
          </div>
        )}
      </div>

      {!previewOnly && <DashboardModal />}
      {!previewOnly && <ToastBanner desktop />}
    </div>
  )
}
