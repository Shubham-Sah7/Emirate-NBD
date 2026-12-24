import { useState } from 'react'
import type {
  ActiveSheet,
  CardItem,
  CryptoAsset,
  ThemeVariant,
  TransactionItem,
} from '../types.ts'
import type { CurrencyCode } from '../utils/format.ts'
import { DesktopOverview, type DesktopNavTab } from './DesktopOverview.tsx'
import {
  DesktopActivityView,
  DesktopCardsView,
  DesktopPortfolioView,
  DesktopSettingsView,
} from './DesktopSubViews.tsx'
import {
  ActivityPulseIcon,
  BellIcon,
  BoltIcon,
  CardTabIcon,
  EyeIcon,
  GridOverviewIcon,
  LayersIcon,
  MonitorIcon,
  SettingsTabIcon,
  SmartphoneIcon,
} from './Icons.tsx'

interface DesktopViewProps {
  savingsBalance: number
  cryptoTotalUsd: number
  cards: CardItem[]
  selectedCardId: string
  onSelectCard: (id: string) => void
  onToggleFreeze: (id: string) => void
  cryptoAssets: CryptoAsset[]
  transactions: TransactionItem[]
  currency: CurrencyCode
  onChangeCurrency: (c: CurrencyCode) => void
  hideBalances: boolean
  onTogglePrivacy: () => void
  theme: ThemeVariant
  onSelectTheme: (t: ThemeVariant) => void
  faceIdEnabled: boolean
  onToggleFaceId: () => void
  alertsEnabled: boolean
  onToggleAlerts: () => void
  unreadCount: number
  onOpenSheet: (sheet: ActiveSheet) => void
  onNotifyToast: (msg: string) => void
  onSwitchToMobile: () => void
}

const NAV_ITEMS: { id: DesktopNavTab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'activity', label: 'Activity' },
  { id: 'cards', label: 'Cards' },
  { id: 'portfolio', label: 'Portfolio' },
  { id: 'settings', label: 'Settings' },
]

export function DesktopView({
  savingsBalance,
  cryptoTotalUsd,
  cards,
  selectedCardId,
  onSelectCard,
  onToggleFreeze,
  cryptoAssets,
  transactions,
  currency,
  onChangeCurrency,
  hideBalances,
  onTogglePrivacy,
  theme,
  onSelectTheme,
  faceIdEnabled,
  onToggleFaceId,
  alertsEnabled,
  onToggleAlerts,
  unreadCount,
  onOpenSheet,
  onNotifyToast,
  onSwitchToMobile,
}: DesktopViewProps) {
  const [activeNav, setActiveNav] = useState<DesktopNavTab>('overview')
  const [globalQuery, setGlobalQuery] = useState('')

  return (
    <div className="dk-shell">
      <div className="dk-frame">
        {/* Top Bar (Finexy + Zentra + Youcare + Mirai) */}
        <header className="dk-topbar">
          <div className="dk-brand">
            <span className="dk-brand-mark">V</span>
            <span className="dk-brand-name">Vault</span>
          </div>

          <nav className="dk-topnav-pills" aria-label="Desktop navigation">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`dk-topnav-btn ${activeNav === item.id ? 'is-active' : ''}`}
                onClick={() => setActiveNav(item.id)}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="dk-topbar-right">
            <div className="dk-device-toggle" role="group" aria-label="Preview mode">
              <button type="button" className="dk-device-btn is-active">
                <MonitorIcon />
                <span>Desktop</span>
              </button>
              <button type="button" className="dk-device-btn" onClick={onSwitchToMobile}>
                <SmartphoneIcon />
                <span>Mobile</span>
              </button>
            </div>

            <button
              type="button"
              className="dk-circle-tool"
              onClick={onTogglePrivacy}
              aria-label={hideBalances ? 'Show balances' : 'Hide balances'}
              title={hideBalances ? 'Show balances' : 'Hide balances'}
            >
              <EyeIcon hidden={hideBalances} />
            </button>

            <button
              type="button"
              className="dk-circle-tool"
              onClick={() => onOpenSheet({ type: 'notifications' })}
              aria-label="Notifications"
            >
              <BellIcon />
              {unreadCount > 0 && <span className="dk-notif-dot" />}
            </button>

            <button
              type="button"
              className="dk-profile-pill"
              onClick={() => onOpenSheet({ type: 'accounts' })}
            >
              <span className="dk-profile-avatar">KV</span>
              <span className="dk-profile-meta">
                <strong>Kelly Victor</strong>
                <span>@kelly.dawn</span>
              </span>
            </button>
          </div>
        </header>

        {/* Body: Slim Left Rail (Finexy) + Main Bento Workspace */}
        <div className="dk-workspace">
          <aside className="dk-rail" aria-label="Quick navigation">
            <div className="dk-rail-group">
              <button
                type="button"
                className={`dk-rail-btn ${activeNav === 'overview' ? 'is-active' : ''}`}
                onClick={() => setActiveNav('overview')}
                title="Overview"
              >
                <GridOverviewIcon />
              </button>
              <button
                type="button"
                className={`dk-rail-btn ${activeNav === 'activity' ? 'is-active' : ''}`}
                onClick={() => setActiveNav('activity')}
                title="Activity"
              >
                <ActivityPulseIcon />
              </button>
              <button
                type="button"
                className={`dk-rail-btn ${activeNav === 'cards' ? 'is-active' : ''}`}
                onClick={() => setActiveNav('cards')}
                title="Cards"
              >
                <CardTabIcon />
              </button>
              <button
                type="button"
                className={`dk-rail-btn ${activeNav === 'portfolio' ? 'is-active' : ''}`}
                onClick={() => setActiveNav('portfolio')}
                title="Portfolio"
              >
                <LayersIcon />
              </button>
              <button
                type="button"
                className="dk-rail-btn"
                onClick={() => onOpenSheet({ type: 'bills' })}
                title="Pay Bills"
              >
                <BoltIcon />
              </button>
              <button
                type="button"
                className={`dk-rail-btn ${activeNav === 'settings' ? 'is-active' : ''}`}
                onClick={() => setActiveNav('settings')}
                title="Settings"
              >
                <SettingsTabIcon />
              </button>
            </div>
          </aside>

          <main className="dk-main">
            {activeNav === 'overview' && (
              <DesktopOverview
                savingsBalance={savingsBalance}
                cryptoTotalUsd={cryptoTotalUsd}
                cards={cards}
                cryptoAssets={cryptoAssets}
                transactions={transactions}
                currency={currency}
                onChangeCurrency={onChangeCurrency}
                hideBalances={hideBalances}
                globalQuery={globalQuery}
                onGlobalQueryChange={setGlobalQuery}
                onNavigateTab={setActiveNav}
                onOpenSheet={onOpenSheet}
                onToggleFreeze={onToggleFreeze}
              />
            )}

            {activeNav === 'activity' && (
              <DesktopActivityView
                transactions={transactions}
                currency={currency}
                hideBalances={hideBalances}
                globalQuery={globalQuery}
                onGlobalQueryChange={setGlobalQuery}
                onOpenSheet={onOpenSheet}
              />
            )}

            {activeNav === 'cards' && (
              <DesktopCardsView
                cards={cards}
                selectedCardId={selectedCardId}
                onSelectCard={onSelectCard}
                onToggleFreeze={onToggleFreeze}
                currency={currency}
                hideBalances={hideBalances}
                onOpenSheet={onOpenSheet}
                onNotifyToast={onNotifyToast}
              />
            )}

            {activeNav === 'portfolio' && (
              <DesktopPortfolioView
                cryptoAssets={cryptoAssets}
                cryptoTotalUsd={cryptoTotalUsd}
                currency={currency}
                hideBalances={hideBalances}
                onOpenSheet={onOpenSheet}
              />
            )}

            {activeNav === 'settings' && (
              <DesktopSettingsView
                theme={theme}
                onSelectTheme={(next) => {
                  onSelectTheme(next)
                  onNotifyToast(`Theme updated`)
                }}
                currency={currency}
                onChangeCurrency={onChangeCurrency}
                hideBalances={hideBalances}
                onTogglePrivacy={onTogglePrivacy}
                faceIdEnabled={faceIdEnabled}
                onToggleFaceId={onToggleFaceId}
                alertsEnabled={alertsEnabled}
                onToggleAlerts={onToggleAlerts}
              />
            )}
          </main>
        </div>
      </div>
    </div>
  )
}
