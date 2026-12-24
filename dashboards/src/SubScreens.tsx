import { useState } from 'react'
import {
  AccountList,
  Amount,
  CardList,
  Icon,
  MoreOffers,
  NotificationList,
  OfferCard,
  SectionHeader,
  TransactionList,
} from './components'
import { useDashboard } from './DashboardStateContext'
import { ALL_QUICK_ACTIONS, beneficiaries, formatAmount, serviceCatalog, uiText, wealthProducts } from './data'

export function SubScreenShell({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle?: string
  children: React.ReactNode
}) {
  const { setNavTab, lang } = useDashboard()
  return (
    <div className="subscreen">
      <div className="subscreen-head">
        <button type="button" className="subscreen-back" onClick={() => setNavTab('home')}>
          <Icon name="chevron_right" size={18} />
          <span>{uiText[lang].backHome}</span>
        </button>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      <div className="subscreen-body">{children}</div>
    </div>
  )
}

export function TransferSubScreen() {
  const { accounts, beneficiaries: _unused, submitTransfer, brand } = {
    ...useDashboard(),
    beneficiaries,
  }
  const [fromId, setFromId] = useState(accounts[0]?.id ?? 'acc-current')
  const [toName, setToName] = useState(_unused[0].name)
  const [amountStr, setAmountStr] = useState('500')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const num = Number(amountStr)
    if (!Number.isFinite(num) || num <= 0) return
    const isUtility = toName.includes('DEWA')
    submitTransfer(fromId, toName, num, isUtility ? 'Utilities' : 'Transfer')
  }

  return (
    <SubScreenShell
      title="Transfer & Pay"
      subtitle={brand === 'ei' ? 'Instant UAE domestic transfers & utility payments' : 'Instant local transfers & bill payments'}
    >
      <form className="panel form-stack" onSubmit={handleSubmit}>
        <label className="field-group">
          <span>From account</span>
          <select value={fromId} onChange={(e) => setFromId(e.target.value)}>
            {accounts.map((acc) => (
              <option key={acc.id} value={acc.id}>
                {acc.name[brand]} ({acc.number}) — AED {formatAmount(acc.balance)}
              </option>
            ))}
          </select>
        </label>

        <div className="field-group">
          <span>Recipient / Biller</span>
          <div className="ben-chips">
            {beneficiaries.map((ben) => (
              <button
                key={ben.id}
                type="button"
                className={`ben-chip ${toName === ben.name ? 'is-active' : ''}`}
                onClick={() => setToName(ben.name)}
              >
                <strong>{ben.name}</strong>
                <span>{ben.bank}</span>
              </button>
            ))}
          </div>
        </div>

        <label className="field-group">
          <span>Amount (AED)</span>
          <input
            type="number"
            min="1"
            step="any"
            value={amountStr}
            onChange={(e) => setAmountStr(e.target.value)}
          />
        </label>

        <button type="submit" className="button is-primary">
          Send AED {formatAmount(Number(amountStr) || 0)}
        </button>
      </form>
    </SubScreenShell>
  )
}

export function WealthSubScreen() {
  const { brand } = useDashboard()
  const items = wealthProducts[brand]
  return (
    <SubScreenShell
      title={brand === 'ei' ? 'Shariah-Compliant Wealth' : 'Wealth & Investments'}
      subtitle={brand === 'ei' ? 'AAOIFI-compliant funds, sukuk & wakala deposits' : 'Global equities, funds & term deposits'}
    >
      <div className="panel">
        <ul className="rows">
          {items.map((item) => (
            <li key={item.title} className="row">
              <span className="tile">
                <Icon name="trending_up" />
              </span>
              <span className="row-text">
                <b>{item.title}</b>
                <span>{item.detail}</span>
              </span>
              <span className="row-end">
                <b>{item.value}</b>
                <span className="amount is-in">{item.change}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </SubScreenShell>
  )
}

export function ServicesSubScreen() {
  const { brand, showToast } = useDashboard()
  const list = serviceCatalog[brand]
  return (
    <SubScreenShell
      title="Banking Services"
      subtitle="Documents, Emirates ID compliance, financing & travel tools"
    >
      <div className="panel">
        <ul className="rows">
          {list.map((srv) => (
            <li key={srv.id}>
              <button
                className="row"
                onClick={() => showToast(`Requested: ${srv.title}`)}
              >
                <span className="tile">
                  <Icon name={srv.icon} />
                </span>
                <span className="row-text">
                  <b>{srv.title}</b>
                  <span>{srv.detail}</span>
                </span>
                <Icon name="chevron_right" size={20} />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </SubScreenShell>
  )
}

export function OffersSubScreen() {
  return (
    <SubScreenShell
      title="Offers & Rewards"
      subtitle="Curated cashback, dining and travel benefits"
    >
      <OfferCard />
      <div className="panel">
        <MoreOffers />
      </div>
    </SubScreenShell>
  )
}

export function AccountsSubScreen() {
  return (
    <SubScreenShell title="Accounts & Activity" subtitle="Deposit accounts and recent ledger">
      <div className="panel">
        <SectionHeader title="Deposit Accounts" />
        <AccountList />
      </div>
      <div className="panel">
        <SectionHeader title="All Recent Transactions" />
        <TransactionList limit={10} />
      </div>
    </SubScreenShell>
  )
}

export function CardsSubScreen() {
  return (
    <SubScreenShell title="Cards Management" subtitle="Balances, credit limits, payments and freeze controls">
      <div className="panel">
        <CardList />
      </div>
    </SubScreenShell>
  )
}

export function DashboardModal() {
  const {
    activeModal,
    setActiveModal,
    brand,
    lang,
    cards,
    quickActionIds,
    toggleQuickActionId,
    toggleCardFreeze,
    payCardDue,
    markAllRead,
    showToast,
  } = useDashboard()

  if (!activeModal) return null

  return (
    <div className="modal-backdrop" onClick={() => setActiveModal(null)} role="presentation">
      <div className="modal-card" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        {activeModal.type === 'notifications' && (
          <>
            <div className="modal-head">
              <h3>Messages &amp; Alerts</h3>
              <button type="button" className="text-button" onClick={markAllRead}>
                Mark all read
              </button>
            </div>
            <NotificationList limit={5} />
          </>
        )}

        {activeModal.type === 'customize-actions' && (
          <>
            <div className="modal-head">
              <h3>Prioritise Quick Actions</h3>
              <button type="button" className="text-button" onClick={() => setActiveModal(null)}>
                Done
              </button>
            </div>
            <p className="modal-sub">
              Urgent payments due appear first automatically. Toggle up to 5 shortcuts for your dashboard:
            </p>
            <div className="customize-list">
              {ALL_QUICK_ACTIONS.map((qa) => {
                const selected = quickActionIds.includes(qa.id)
                return (
                  <button
                    key={qa.id}
                    type="button"
                    className={`customize-item ${selected ? 'is-selected' : ''}`}
                    onClick={() => toggleQuickActionId(qa.id)}
                  >
                    <Icon name={qa.icon} size={20} />
                    <span>{qa.label[lang]}</span>
                    <strong>{selected ? 'Active' : 'Add'}</strong>
                  </button>
                )
              })}
            </div>
          </>
        )}

        {activeModal.type === 'pay-card' && (() => {
          const card = cards.find((c) => c.kind === 'credit') ?? cards[0]
          return (
            <>
              <div className="modal-head">
                <h3>Pay {card.name[brand]}</h3>
                <button type="button" className="text-button" onClick={() => setActiveModal(null)}>
                  Close
                </button>
              </div>
              <p className="modal-sub">
                Card {card.number} · {card.detail[brand][lang]}
              </p>
              <div className="modal-amount">
                <Amount value={card.amount} />
              </div>
              <button
                type="button"
                className="button is-primary"
                onClick={() => payCardDue(card.amount)}
              >
                Pay Full Balance (AED {formatAmount(card.amount)})
              </button>
            </>
          )
        })()}

        {activeModal.type === 'manage-card' && (() => {
          const card = cards.find((c) => c.id === activeModal.cardId) ?? cards[0]
          const avail = card.creditLimit ? Math.max(0, card.creditLimit - card.amount) : null
          return (
            <>
              <div className="modal-head">
                <h3>{card.name[brand]}</h3>
                <button type="button" className="text-button" onClick={() => setActiveModal(null)}>
                  Close
                </button>
              </div>
              <p className="modal-sub">
                {card.number} · {card.detail[brand][lang]} · {card.frozen ? 'Frozen' : 'Active'}
              </p>
              <div className="modal-meta-box">
                <div>
                  <span>{card.label[lang]}</span>
                  <strong>AED {formatAmount(card.amount)}</strong>
                </div>
                {avail !== null && card.creditLimit && (
                  <div>
                    <span>Available credit</span>
                    <strong>
                      AED {formatAmount(avail)} / {formatAmount(card.creditLimit)}
                    </strong>
                  </div>
                )}
              </div>
              <div className="modal-actions">
                {card.kind === 'credit' && card.amount > 0 && (
                  <button
                    type="button"
                    className="button is-primary"
                    onClick={() => payCardDue(card.amount)}
                  >
                    Pay AED {formatAmount(card.amount)}
                  </button>
                )}
                <button
                  type="button"
                  className="button is-secondary"
                  onClick={() => toggleCardFreeze(card.id)}
                >
                  {card.frozen ? 'Unfreeze Card' : 'Freeze Card'}
                </button>
              </div>
            </>
          )
        })()}

        {activeModal.type === 'transaction' && (
          <>
            <div className="modal-head">
              <h3>{activeModal.tx.party}</h3>
              <button type="button" className="text-button" onClick={() => setActiveModal(null)}>
                Close
              </button>
            </div>
            <p className="modal-sub">
              {activeModal.tx.detail[brand][lang]} · {activeModal.tx.date[lang]}
            </p>
            <div className="modal-amount">
              <Amount
                value={activeModal.tx.amount}
                signed
                declined={activeModal.tx.status === 'Declined'}
              />
            </div>
            <div className="modal-meta-box">
              <div>
                <span>Account / Card</span>
                <strong>{activeModal.tx.cardOrAccount}</strong>
              </div>
              <div>
                <span>Status</span>
                <strong>{activeModal.tx.status}</strong>
              </div>
              <div>
                <span>Category</span>
                <strong>{activeModal.tx.category[lang]}</strong>
              </div>
            </div>
            <button
              type="button"
              className="button is-secondary"
              onClick={() => {
                showToast('Receipt PDF downloaded')
                setActiveModal(null)
              }}
            >
              Download Receipt
            </button>
          </>
        )}
      </div>
    </div>
  )
}
