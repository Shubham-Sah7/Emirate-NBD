import { THEME_OPTIONS } from '../data/mockData.ts'
import type { ActiveSheet, ThemeVariant } from '../types.ts'
import type { CurrencyCode } from '../utils/format.ts'
import { ChevronRightIcon } from './Icons.tsx'

interface SettingsViewProps {
  theme: ThemeVariant
  onSelectTheme: (theme: ThemeVariant) => void
  currency: CurrencyCode
  onChangeCurrency: (currency: CurrencyCode) => void
  hideBalances: boolean
  onTogglePrivacy: () => void
  faceIdEnabled: boolean
  onToggleFaceId: () => void
  alertsEnabled: boolean
  onToggleAlerts: () => void
  onOpenSheet: (sheet: ActiveSheet) => void
}

const CURRENCIES: CurrencyCode[] = ['USD', 'EUR', 'GBP']

export function SettingsView({
  theme,
  onSelectTheme,
  currency,
  onChangeCurrency,
  hideBalances,
  onTogglePrivacy,
  faceIdEnabled,
  onToggleFaceId,
  alertsEnabled,
  onToggleAlerts,
  onOpenSheet,
}: SettingsViewProps) {
  return (
    <div className="screen-scroll light-page">
      <div className="light-page-inner">
        <header className="analytics-header">
          <h1 className="page-title-left">Settings</h1>
        </header>

        {/* Profile Card */}
        <section className="profile-card">
          <div className="profile-avatar-lg">KV</div>
          <div className="profile-card__info">
            <strong>Kelly Victor</strong>
            <span>@kelly.dawn · Tier 2 Verified</span>
          </div>
          <span className="verified-pill">Verified</span>
        </section>

        {/* Theme Switcher (inspired by Image 2 & 3) */}
        <section className="section-block">
          <div className="section-header">
            <h2 className="section-title">Home Appearance</h2>
            <span className="muted-label">Live preview</span>
          </div>

          <div className="theme-grid">
            {THEME_OPTIONS.map((opt) => {
              const active = opt.id === theme
              return (
                <button
                  key={opt.id}
                  type="button"
                  className={`theme-card ${active ? 'is-active' : ''}`}
                  onClick={() => onSelectTheme(opt.id)}
                >
                  <span className="theme-swatch" style={{ background: opt.swatch }} />
                  <div className="theme-card__copy">
                    <strong>{opt.name}</strong>
                    <span>{opt.subtitle}</span>
                  </div>
                </button>
              )
            })}
          </div>
        </section>

        {/* Preferences */}
        <section className="section-block">
          <div className="section-header">
            <h2 className="section-title">Preferences &amp; Security</h2>
          </div>

          <div className="activity-card settings-list">
            <div className="settings-row">
              <div className="settings-row__text">
                <strong>Hide Balances</strong>
                <span>Mask totals across Home &amp; Cards</span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={hideBalances}
                className={`ios-switch ${hideBalances ? 'is-on' : ''}`}
                onClick={onTogglePrivacy}
              >
                <span className="ios-switch__thumb" />
              </button>
            </div>

            <div className="settings-row">
              <div className="settings-row__text">
                <strong>Face ID Unlock</strong>
                <span>Require biometrics for transfers</span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={faceIdEnabled}
                className={`ios-switch ${faceIdEnabled ? 'is-on' : ''}`}
                onClick={onToggleFaceId}
              >
                <span className="ios-switch__thumb" />
              </button>
            </div>

            <div className="settings-row">
              <div className="settings-row__text">
                <strong>Instant Alerts</strong>
                <span>Push alert for card &amp; chain activity</span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={alertsEnabled}
                className={`ios-switch ${alertsEnabled ? 'is-on' : ''}`}
                onClick={onToggleAlerts}
              >
                <span className="ios-switch__thumb" />
              </button>
            </div>

            <div className="settings-row">
              <div className="settings-row__text">
                <strong>Display Currency</strong>
                <span>Convert balances across accounts</span>
              </div>
              <div className="currency-pills">
                {CURRENCIES.map((code) => (
                  <button
                    key={code}
                    type="button"
                    className={`currency-chip ${currency === code ? 'is-active' : ''}`}
                    onClick={() => onChangeCurrency(code)}
                  >
                    {code}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Connected Vaults */}
        <section className="section-block">
          <div className="section-header">
            <h2 className="section-title">Connected Accounts</h2>
          </div>

          <div className="activity-card settings-list">
            <button
              type="button"
              className="settings-row settings-row--clickable"
              onClick={() => onOpenSheet({ type: 'accounts' })}
            >
              <div className="settings-row__text">
                <strong>Savings Account ··2983</strong>
                <span>Primary USD checking &amp; ACH</span>
              </div>
              <ChevronRightIcon />
            </button>

            <button
              type="button"
              className="settings-row settings-row--clickable"
              onClick={() => onOpenSheet({ type: 'accounts' })}
            >
              <div className="settings-row__text">
                <strong>Wallet 1 (Multi-Chain)</strong>
                <span>BTC · XMR · ETH · USDT synced</span>
              </div>
              <ChevronRightIcon />
            </button>
          </div>
        </section>
      </div>
    </div>
  )
}
