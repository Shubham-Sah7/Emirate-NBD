import { useEffect, useMemo, useState } from 'react'
import { AnalyticsView } from './components/AnalyticsView.tsx'
import { CardsView } from './components/CardsView.tsx'
import { DesktopView } from './components/DesktopView.tsx'
import { HomeView } from './components/HomeView.tsx'
import { MonitorIcon, SmartphoneIcon } from './components/Icons.tsx'
import { SettingsView } from './components/SettingsView.tsx'
import { Sheets } from './components/Sheets.tsx'
import { FloatingDock, StatusBar } from './components/StatusBarAndDock.tsx'
import {
  INITIAL_CARDS,
  INITIAL_CRYPTO_ASSETS,
  INITIAL_NOTIFICATIONS,
  INITIAL_TRANSACTIONS,
  THEME_OPTIONS,
} from './data/mockData.ts'
import type {
  AccountScope,
  ActiveSheet,
  CardItem,
  NotificationItem,
  TabId,
  ThemeVariant,
  TransactionItem,
} from './types.ts'
import type { CurrencyCode } from './utils/format.ts'

// Outer phone size in px: a 393 x 852 screen plus the bezel on each side.
const PHONE_WIDTH = 417
const PHONE_HEIGHT = 876
const MARGIN = 44

function getScale() {
  return Math.min(
    1,
    (window.innerHeight - MARGIN * 2) / PHONE_HEIGHT,
    (window.innerWidth - 32) / PHONE_WIDTH,
  )
}

/** Shrinks the phone to fit small windows, so screens can always be built at 393 x 852. */
function useFitScale() {
  const [scale, setScale] = useState(getScale)
  useEffect(() => {
    const onResize = () => setScale(getScale())
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])
  return scale
}

function getInitialViewport(): 'desktop' | 'mobile' {
  const param = new URLSearchParams(window.location.search).get('view')
  if (param === 'mobile') return 'mobile'
  if (param === 'desktop') return 'desktop'
  return window.innerWidth >= 960 ? 'desktop' : 'mobile'
}

const THEME_CYCLE: ThemeVariant[] = ['obsidian', 'terracotta', 'indigo', 'stone']

export default function App() {
  const scale = useFitScale()

  const [viewportMode, setViewportMode] = useState<'desktop' | 'mobile'>(getInitialViewport)
  const [activeTab, setActiveTab] = useState<TabId>('home')
  const [theme, setTheme] = useState<ThemeVariant>('obsidian')
  const [accountScope, setAccountScope] = useState<AccountScope>('combined')
  const [currency, setCurrency] = useState<CurrencyCode>('USD')
  const [hideBalances, setHideBalances] = useState(false)
  const [faceIdEnabled, setFaceIdEnabled] = useState(true)
  const [alertsEnabled, setAlertsEnabled] = useState(true)

  const [savingsBalance, setSavingsBalance] = useState(15245.0)
  const [cards, setCards] = useState<CardItem[]>(INITIAL_CARDS)
  const [selectedCardId, setSelectedCardId] = useState<string>(INITIAL_CARDS[0].id)
  const [cryptoAssets] = useState(INITIAL_CRYPTO_ASSETS)
  const [transactions, setTransactions] = useState<TransactionItem[]>(INITIAL_TRANSACTIONS)
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS)
  const [activeSheet, setActiveSheet] = useState<ActiveSheet>(null)
  const [toast, setToast] = useState<string | null>(null)

  const cryptoTotalUsd = useMemo(
    () => cryptoAssets.reduce((sum, asset) => sum + asset.holdings * asset.priceUsd, 0),
    [cryptoAssets],
  )

  const unreadCount = useMemo(
    () => notifications.filter((n) => n.unread).length,
    [notifications],
  )

  const showToast = (message: string) => {
    setToast(message)
  }

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), 2300)
    return () => window.clearTimeout(timer)
  }, [toast])

  const handleCycleTheme = () => {
    const nextIdx = (THEME_CYCLE.indexOf(theme) + 1) % THEME_CYCLE.length
    const nextTheme = THEME_CYCLE[nextIdx]
    setTheme(nextTheme)
    const meta = THEME_OPTIONS.find((t) => t.id === nextTheme)
    if (meta) showToast(`Theme: ${meta.name}`)
  }

  const handleToggleFreeze = (cardId: string) => {
    setCards((prev) =>
      prev.map((card) => {
        if (card.id !== cardId) return card
        const nextFrozen = !card.frozen
        showToast(nextFrozen ? `Card ••${card.last4} frozen` : `Card ••${card.last4} active`)
        return { ...card, frozen: nextFrozen }
      }),
    )
  }

  const handleUpdateLimit = (cardId: string, newLimit: number) => {
    setCards((prev) =>
      prev.map((c) => (c.id === cardId ? { ...c, monthlyLimit: newLimit } : c)),
    )
    showToast(`Monthly limit updated to $${newLimit.toLocaleString('en-US')}`)
  }

  const handleSendMoney = (recipient: string, amountUsd: number, mode: 'fiat' | 'crypto') => {
    setSavingsBalance((prev) => Math.max(0, prev - amountUsd))
    const initials = recipient
      .split(/[\s.]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((s) => s[0].toUpperCase())
      .join('')
    const newTx: TransactionItem = {
      id: `tx-${Date.now()}`,
      title: `To ${recipient}`,
      subtitle: 'Just now',
      amount: -amountUsd,
      category: mode === 'crypto' ? 'Crypto Send' : 'Transfer',
      kind: mode === 'crypto' ? 'crypto' : 'debit',
      timestamp: 'Just now',
      accountTag: mode === 'crypto' ? 'Wallet 1' : 'Savings ··2983',
      badgeText: initials || '→',
      badgeColor: '#FFFFFF',
      badgeBg: mode === 'crypto' ? '#111214' : '#2563EB',
      reference: `TXN-${Math.floor(100000 + Math.random() * 899999)}`,
    }
    setTransactions((prev) => [newTx, ...prev])
    showToast(`Sent $${amountUsd.toLocaleString('en-US')} to ${recipient}`)
  }

  const handleTopUp = (amountUsd: number, target: string) => {
    if (target === 'savings') {
      setSavingsBalance((prev) => prev + amountUsd)
    } else {
      setCards((prev) =>
        prev.map((c) => (c.id === target ? { ...c, balance: c.balance + amountUsd } : c)),
      )
    }
    const targetCard = cards.find((c) => c.id === target)
    const newTx: TransactionItem = {
      id: `tx-${Date.now()}`,
      title: targetCard ? `Top Up ··${targetCard.last4}` : 'Vault Deposit',
      subtitle: 'Just now',
      amount: amountUsd,
      category: 'Deposit',
      kind: 'received',
      timestamp: 'Just now',
      accountTag: targetCard ? `${targetCard.label} ··${targetCard.last4}` : 'Savings ··2983',
      badgeText: '+',
      badgeColor: '#16A34A',
      badgeBg: '#E7F8EE',
      reference: `DEP-${Math.floor(100000 + Math.random() * 899999)}`,
    }
    setTransactions((prev) => [newTx, ...prev])
    showToast(`Added $${amountUsd.toLocaleString('en-US')}`)
  }

  const handlePayBill = (title: string, amountUsd: number) => {
    setSavingsBalance((prev) => Math.max(0, prev - amountUsd))
    const newTx: TransactionItem = {
      id: `tx-${Date.now()}`,
      title,
      subtitle: 'Just now',
      amount: -amountUsd,
      category: 'Bill Pay',
      kind: 'debit',
      timestamp: 'Just now',
      accountTag: 'Savings ··2983',
      badgeText: '⚡',
      badgeColor: '#111214',
      badgeBg: '#FEF3C7',
      reference: `BIL-${Math.floor(100000 + Math.random() * 899999)}`,
    }
    setTransactions((prev) => [newTx, ...prev])
    showToast(`Paid ${title} ($${amountUsd.toFixed(2)})`)
  }

  const themeMeta = THEME_OPTIONS.find((t) => t.id === theme)
  const useLightStatusBar = activeTab === 'home' && Boolean(themeMeta?.isDarkHero)

  const sheetNode = activeSheet ? (
    <Sheets
      key={`${activeSheet.type}-${
        activeSheet.type === 'limits'
          ? activeSheet.cardId
          : activeSheet.type === 'topup'
            ? activeSheet.targetCardId ?? 'savings'
            : activeSheet.type === 'transaction'
              ? activeSheet.transaction.id
              : activeSheet.type === 'asset'
                ? activeSheet.asset.id
                : 'default'
      }`}
      sheet={activeSheet}
      onClose={() => setActiveSheet(null)}
      cards={cards}
      currency={currency}
      hideBalances={hideBalances}
      accountScope={accountScope}
      onChangeScope={setAccountScope}
      theme={theme}
      onSelectTheme={setTheme}
      notifications={notifications}
      onMarkAllRead={() =>
        setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))
      }
      onSendMoney={handleSendMoney}
      onTopUp={handleTopUp}
      onUpdateLimit={handleUpdateLimit}
      onPayBill={handlePayBill}
      onNotifyToast={showToast}
    />
  ) : null

  if (viewportMode === 'desktop') {
    return (
      <div className="dk-root">
        <DesktopView
          savingsBalance={savingsBalance}
          cryptoTotalUsd={cryptoTotalUsd}
          cards={cards}
          selectedCardId={selectedCardId}
          onSelectCard={setSelectedCardId}
          onToggleFreeze={handleToggleFreeze}
          cryptoAssets={cryptoAssets}
          transactions={transactions}
          currency={currency}
          onChangeCurrency={setCurrency}
          hideBalances={hideBalances}
          onTogglePrivacy={() => setHideBalances((prev) => !prev)}
          theme={theme}
          onSelectTheme={setTheme}
          faceIdEnabled={faceIdEnabled}
          onToggleFaceId={() => setFaceIdEnabled((prev) => !prev)}
          alertsEnabled={alertsEnabled}
          onToggleAlerts={() => setAlertsEnabled((prev) => !prev)}
          unreadCount={unreadCount}
          onOpenSheet={setActiveSheet}
          onNotifyToast={showToast}
          onSwitchToMobile={() => setViewportMode('mobile')}
        />

        {toast && (
          <div className="toast-pill toast-pill--desktop" role="status">
            {toast}
          </div>
        )}

        {sheetNode}
      </div>
    )
  }

  return (
    <main className="stage stage--with-bar">
      <div className="stage-switcher" role="group" aria-label="Preview mode">
        <button
          type="button"
          className="stage-switcher__btn"
          onClick={() => setViewportMode('desktop')}
        >
          <MonitorIcon />
          <span>Desktop</span>
        </button>
        <button type="button" className="stage-switcher__btn is-active">
          <SmartphoneIcon />
          <span>Mobile</span>
        </button>
      </div>

      <div className="phone" style={{ zoom: scale }}>
        <i className="button action" />
        <i className="button volume-up" />
        <i className="button volume-down" />
        <i className="button power" />
        <div className="screen">
          <StatusBar lightText={useLightStatusBar} />
          <div className="island" />

          <div className="content">
            {activeTab === 'home' && (
              <HomeView
                theme={theme}
                accountScope={accountScope}
                currency={currency}
                hideBalances={hideBalances}
                onTogglePrivacy={() => setHideBalances((prev) => !prev)}
                onCycleTheme={handleCycleTheme}
                savingsBalance={savingsBalance}
                cryptoTotalUsd={cryptoTotalUsd}
                primaryCardSpent={cards[0].spentThisMonth}
                activeCardsCount={cards.filter((c) => !c.frozen).length}
                cryptoAssets={cryptoAssets}
                transactions={transactions}
                unreadNotifications={unreadCount}
                onNavigateTab={setActiveTab}
                onOpenSheet={setActiveSheet}
              />
            )}

            {activeTab === 'cards' && (
              <CardsView
                cards={cards}
                selectedCardId={selectedCardId}
                onSelectCard={setSelectedCardId}
                onToggleFreeze={handleToggleFreeze}
                currency={currency}
                hideBalances={hideBalances}
                transactions={transactions}
                onNavigateTab={setActiveTab}
                onOpenSheet={setActiveSheet}
                onNotifyToast={showToast}
              />
            )}

            {activeTab === 'analytics' && (
              <AnalyticsView
                cryptoAssets={cryptoAssets}
                cryptoTotalUsd={cryptoTotalUsd}
                currency={currency}
                hideBalances={hideBalances}
                onOpenSheet={setActiveSheet}
              />
            )}

            {activeTab === 'settings' && (
              <SettingsView
                theme={theme}
                onSelectTheme={(next) => {
                  setTheme(next)
                  const info = THEME_OPTIONS.find((t) => t.id === next)
                  if (info) showToast(`Theme: ${info.name}`)
                }}
                currency={currency}
                onChangeCurrency={setCurrency}
                hideBalances={hideBalances}
                onTogglePrivacy={() => setHideBalances((prev) => !prev)}
                faceIdEnabled={faceIdEnabled}
                onToggleFaceId={() => setFaceIdEnabled((prev) => !prev)}
                alertsEnabled={alertsEnabled}
                onToggleAlerts={() => setAlertsEnabled((prev) => !prev)}
                onOpenSheet={setActiveSheet}
              />
            )}
          </div>

          <FloatingDock
            activeTab={activeTab}
            onSelect={setActiveTab}
            darkVariant={activeTab === 'home' && theme === 'obsidian'}
          />

          {toast && (
            <div className="toast-pill" role="status">
              {toast}
            </div>
          )}

          {sheetNode}

          <div className="home-indicator" />
        </div>
      </div>
    </main>
  )
}
