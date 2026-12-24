import type { TabId } from '../types.ts'
import { AnalyticsTabIcon, CardTabIcon, HomeIcon, SettingsTabIcon } from './Icons.tsx'

export function StatusBar({ lightText }: { lightText: boolean }) {
  return (
    <div className={`status-bar ${lightText ? 'status-bar--light' : ''}`} aria-hidden="true">
      <span className="time">9:41</span>
      <span className="status-icons">
        <svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor">
          <rect x="0" y="8" width="3" height="4" rx="1" />
          <rect x="5" y="5.5" width="3" height="6.5" rx="1" />
          <rect x="10" y="3" width="3" height="9" rx="1" />
          <rect x="15" y="0" width="3" height="12" rx="1" />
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

const TABS: { id: TabId; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'cards', label: 'Cards' },
  { id: 'analytics', label: 'Analytics' },
  { id: 'settings', label: 'Settings' },
]

export function FloatingDock({
  activeTab,
  onSelect,
  darkVariant = false,
}: {
  activeTab: TabId
  onSelect: (tab: TabId) => void
  darkVariant?: boolean
}) {
  return (
    <nav className={`floating-dock ${darkVariant ? 'floating-dock--dark' : ''}`} aria-label="Main navigation">
      {TABS.map((tab) => {
        const isActive = tab.id === activeTab
        return (
          <button
            key={tab.id}
            type="button"
            className={`dock-item ${isActive ? 'is-active' : ''}`}
            onClick={() => onSelect(tab.id)}
            aria-current={isActive ? 'page' : undefined}
          >
            <span className="dock-icon">
              {tab.id === 'home' && <HomeIcon filled={isActive} />}
              {tab.id === 'cards' && <CardTabIcon filled={isActive} />}
              {tab.id === 'analytics' && <AnalyticsTabIcon filled={isActive} />}
              {tab.id === 'settings' && <SettingsTabIcon filled={isActive} />}
            </span>
            <span className="dock-label">{tab.label}</span>
          </button>
        )
      })}
    </nav>
  )
}
