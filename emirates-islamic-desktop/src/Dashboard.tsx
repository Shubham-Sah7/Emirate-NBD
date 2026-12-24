import { useEffect, useRef, useState, type FormEvent } from 'react'
import offerDining from './assets/offer-dining.jpg'
import offerShopping from './assets/offer-shopping.jpg'
import offerTravel from './assets/offer-travel.jpg'
import { AccountRow, Amount, BankCard, Button, CardRow, Field, OfferFeature, OfferRow, QuickAction, SectionHeader, SidePanel, StatusLabel, TransactionRow } from './components.tsx'
import { accounts, alerts, cards, customer, services, today, transactions, wealth, type Account, type Card, type Transaction } from './data.ts'
import { Icon } from './Icon.tsx'
import { brand } from './theme.ts'

type Panel =
  | { kind: 'transfer' }
  | { kind: 'bill'; biller?: string; amount?: string }
  | { kind: 'beneficiary' }
  | { kind: 'service'; name?: string }
  | { kind: 'settings' }
  | { kind: 'profile' }
  | { kind: 'account'; account: Account }
  | { kind: 'card'; card: Card }
  | { kind: 'transaction'; tx: Transaction }

type Filter = 'All' | 'Money in' | 'Money out'

const NAV = [
  ['Overview', 'top'],
  ['Accounts', 'accounts'],
  ['Cards', 'cards'],
  ['Transfer & Pay', 'transfer'],
  ['Wealth', 'wealth'],
  ['Services', 'services'],
  ['Offers', 'offers'],
]

const PANEL_TITLE: Record<Panel['kind'], string> = {
  transfer: 'Transfer money',
  bill: 'Pay a bill',
  beneficiary: 'Add a beneficiary',
  service: 'Request a service',
  settings: 'Settings',
  profile: 'Your profile',
  account: 'Account details',
  card: 'Card details',
  transaction: 'Transaction details',
}

const CREDIT_CARD = 'Visa Signature Credit Card •••• 4821'
const total = accounts.reduce((sum, a) => sum + a.balance, 0)
const gregorian = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(today)
const hijri = new Intl.DateTimeFormat('en-GB-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' }).format(today)

const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })

export function Dashboard() {
  const [hidden, setHidden] = useState(() => localStorage.getItem('hide-balances') === 'true')
  const [menu, setMenu] = useState<'alerts' | 'search' | null>(null)
  const [panel, setPanel] = useState<Panel | null>(null)
  const [filter, setFilter] = useState<Filter>('All')
  const [locked, setLocked] = useState<string[]>([])
  const [query, setQuery] = useState('')
  const [toast, setToast] = useState('')
  const [signedOut, setSignedOut] = useState(false)
  const header = useRef<HTMLElement>(null)
  const search = useRef<HTMLInputElement>(null)

  useEffect(() => localStorage.setItem('hide-balances', String(hidden)), [hidden])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        search.current?.focus()
      }
      if (e.key === 'Escape') setMenu(null)
    }
    const onPointer = (e: PointerEvent) => {
      if (!header.current?.contains(e.target as Node)) setMenu(null)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer)
    }
  }, [])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(''), 4000)
    return () => window.clearTimeout(timer)
  }, [toast])

  if (signedOut) {
    return (
      <main className="signed-out">
        <span className={`logo logo-${brand}`} />
        <h1>You’re logged out</h1>
        <p>For your security, close this browser window.</p>
        <Button onClick={() => setSignedOut(false)}>Log in again</Button>
      </main>
    )
  }

  const rows = transactions.filter((t) => filter === 'All' || (filter === 'Money in' ? t.amount > 0 : t.amount < 0))
  const service = (name?: string) => setPanel({ kind: 'service', name })

  const runAlert = (index: number) => {
    setMenu(null)
    if (index === 0) setPanel({ kind: 'bill', biller: CREDIT_CARD, amount: '3480.50' })
    else service(index === 1 ? 'Update Emirates ID' : 'Statements and letters')
  }

  const alertList = (
    <ul className="rows">
      {alerts.map((a, i) => (
        <li key={a.title} className="row alert">
          <span className={a.urgent ? 'is-urgent' : ''}><Icon name={a.icon} /></span>
          <span className="row-main">
            <strong>{a.title}</strong>
            <small>{hidden ? a.detail.replace(/AED [\d,.]+/, 'AED ••••••') : a.detail}</small>
          </span>
          <Button variant="text" aria-label={`${a.action}: ${a.title}`} onClick={() => runAlert(i)}>{a.action}</Button>
        </li>
      ))}
    </ul>
  )

  const searchable: { label: string; hint: string; run: () => void }[] = [
    { label: 'Transfer money', hint: 'Action', run: () => setPanel({ kind: 'transfer' }) },
    { label: 'Pay bills', hint: 'Action', run: () => setPanel({ kind: 'bill' }) },
    { label: 'Add beneficiary', hint: 'Action', run: () => setPanel({ kind: 'beneficiary' }) },
    ...accounts.map((account) => ({ label: account.name, hint: 'Account', run: () => setPanel({ kind: 'account', account }) })),
    ...cards.map((card) => ({ label: card.name, hint: 'Card', run: () => setPanel({ kind: 'card', card }) })),
    ...services.map((s) => ({ label: s.name, hint: 'Service', run: () => service(s.name) })),
    ...transactions.map((tx) => ({ label: tx.party, hint: `Transaction, ${tx.date}`, run: () => setPanel({ kind: 'transaction', tx }) })),
  ]
  const term = query.trim().toLowerCase()
  const results = searchable.filter((r) => r.label.toLowerCase().includes(term)).slice(0, term ? 7 : 3)

  const submit = (message: string) => (e: FormEvent) => {
    e.preventDefault()
    setPanel(null)
    setToast(message)
  }

  return (
    <div className="app">
      <header className="header" ref={header}>
        <div className="header-top wrap">
          <button type="button" className="logo-link" aria-label={`${brand === 'ei' ? 'Emirates Islamic' : 'Emirates NBD'}, back to top`} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <span className={`logo logo-${brand}`} />
          </button>
          <div className="search">
            <Icon name="search" size={22} />
            <input
              ref={search}
              type="search"
              placeholder="Search transactions, payees and services"
              aria-label="Search"
              value={query}
              onFocus={() => setMenu('search')}
              onChange={(e) => {
                setQuery(e.target.value)
                setMenu('search')
              }}
            />
            <kbd>⌘K</kbd>
            {menu === 'search' && (
              <ul className="menu search-menu">
                {results.map((r) => (
                  <li key={r.label + r.hint}>
                    <button
                      type="button"
                      className="menu-item"
                      onClick={() => {
                        setMenu(null)
                        setQuery('')
                        r.run()
                      }}
                    >
                      {r.label}
                      <small>{r.hint}</small>
                    </button>
                  </li>
                ))}
                {results.length === 0 && <li className="menu-empty">Nothing matches “{query}”. Try a merchant or service name.</li>}
              </ul>
            )}
          </div>
          <div className="header-actions">
            <button type="button" className="icon-btn" aria-label="Notifications and messages, 3 waiting" aria-expanded={menu === 'alerts'} onClick={() => setMenu(menu === 'alerts' ? null : 'alerts')}>
              <Icon name="notifications" />
              <i className="badge">3</i>
            </button>
            {menu === 'alerts' && (
              <div className="menu alerts-menu">
                <h2>Notifications</h2>
                {alertList}
              </div>
            )}
            <button type="button" className="icon-btn" aria-label="Settings" onClick={() => setPanel({ kind: 'settings' })}><Icon name="settings" /></button>
            <button type="button" className="logout" onClick={() => setSignedOut(true)}><Icon name="logout" size={22} />Log out</button>
          </div>
          <button type="button" className="profile" onClick={() => setPanel({ kind: 'profile' })}>
            <Icon name="person" />
            <span className="row-main"><strong>{customer.name}</strong><small>{customer.tier}</small></span>
          </button>
        </div>
        <nav className="nav" aria-label="Main">
          <div className="wrap">
            {NAV.map(([label, target], i) => (
              <button
                key={label}
                type="button"
                aria-current={i === 0 ? 'page' : undefined}
                onClick={() => (target === 'transfer' ? setPanel({ kind: 'transfer' }) : target === 'top' ? window.scrollTo({ top: 0, behavior: 'smooth' }) : scrollTo(target))}
              >
                {label}
              </button>
            ))}
          </div>
        </nav>
      </header>

      <main>
        <div className="hero">
          <div className="wrap">
            <h1>Good morning, {customer.name}</h1>
            <p>{gregorian}<span className="sep" />{hijri}</p>
            <div className="hero-shapes" aria-hidden="true"><i /><i /></div>
          </div>
        </div>

        <div className="wrap columns">
          <div className="stack">
            <section className="balance" aria-label="Financial overview">
              <div className="balance-top">
                <div>
                  <div className="balance-label">
                    Total available balance
                    <button type="button" className="icon-btn" aria-label={hidden ? 'Show balances' : 'Hide balances'} onClick={() => setHidden(!hidden)}>
                      <Icon name={hidden ? 'visibility_off' : 'visibility'} size={22} />
                    </button>
                  </div>
                  <div className="balance-figure"><Amount value={total} hidden={hidden} /></div>
                </div>
                <dl className="summary">
                  {accounts.map((a) => (
                    <div key={a.number}>
                      <dt>{a.name}</dt>
                      <dd><Amount value={a.balance} hidden={hidden} /></dd>
                    </div>
                  ))}
                </dl>
              </div>
              <div className="quick-actions" role="group" aria-label="Quick actions">
                <QuickAction icon="swap_horiz" label="Transfer money" onClick={() => setPanel({ kind: 'transfer' })} />
                <QuickAction icon="receipt_long" label="Pay bills" onClick={() => setPanel({ kind: 'bill' })} />
                <QuickAction icon="credit_card" label="Manage cards" onClick={() => setPanel({ kind: 'card', card: cards[0] })} />
                <QuickAction icon="person_add" label="Add beneficiary" onClick={() => setPanel({ kind: 'beneficiary' })} />
                <QuickAction icon="room_service" label="Request services" onClick={() => service()} />
              </div>
            </section>

            <div className="panel split">
              <section id="accounts" aria-labelledby="accounts-title">
                <SectionHeader id="accounts-title" title="Accounts">
                  <Button variant="text" onClick={() => service('Open a new account')}>Open account</Button>
                </SectionHeader>
                <ul className="rows">
                  {accounts.map((account) => <AccountRow key={account.number} account={account} hidden={hidden} onClick={() => setPanel({ kind: 'account', account })} />)}
                </ul>
              </section>
              <section id="cards" aria-labelledby="cards-title">
                <SectionHeader id="cards-title" title="Cards">
                  <Button variant="text" onClick={() => setPanel({ kind: 'card', card: cards[0] })}>Manage</Button>
                </SectionHeader>
                <ul className="rows">
                  {cards.map((card) => <CardRow key={card.id} card={card} locked={locked.includes(card.id)} hidden={hidden} onClick={() => setPanel({ kind: 'card', card })} />)}
                </ul>
              </section>
            </div>

            <section className="panel" aria-labelledby="transactions-title">
              <SectionHeader id="transactions-title" title="Recent transactions">
                <div className="filters" role="group" aria-label="Filter transactions">
                  {(['All', 'Money in', 'Money out'] as const).map((f) => (
                    <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)}>{f}</button>
                  ))}
                </div>
              </SectionHeader>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr><th>Merchant</th><th>Description</th><th>Category</th><th>Date</th><th>Status</th><th>Amount</th></tr>
                  </thead>
                  <tbody>
                    {rows.map((tx) => <TransactionRow key={tx.party} tx={tx} hidden={hidden} onOpen={() => setPanel({ kind: 'transaction', tx })} />)}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          <aside className="stack">
            <section className="panel" aria-labelledby="alerts-title">
              <SectionHeader id="alerts-title" title="Messages and alerts" />
              {alertList}
            </section>

            <section id="offers" className="open" aria-labelledby="offers-title">
              <SectionHeader id="offers-title" title="Offers for you" />
              <OfferFeature image={offerTravel} tag="Travel" title="10% cashback on winter travel" detail="With your Visa Signature card, until 31 January" onClick={() => service('Winter travel cashback')} />
              <ul className="rows">
                <OfferRow image={offerDining} title="Buy one, get one free dining" detail="At 40 restaurants across the UAE" onClick={() => service('Dining offer')} />
                <OfferRow image={offerShopping} title="5% cashback on groceries" detail="Every weekend in January" onClick={() => service('Grocery cashback')} />
              </ul>
            </section>

            <section id="wealth" className="open" aria-labelledby="wealth-title">
              <SectionHeader id="wealth-title" title="Wealth">
                <Button variant="text" onClick={() => service('Sukuk and funds')}>Invest</Button>
              </SectionHeader>
              <div className="wealth-total"><Amount value={wealth.total} hidden={hidden} /></div>
              <p className="wealth-change">{hidden ? 'Balances hidden' : <>Up <Amount value={wealth.change} hidden={false} /> ({wealth.percent}) this quarter</>}</p>
              <div className="wealth-bar" aria-hidden="true">
                {wealth.parts.map((p) => <i key={p.name} style={{ flexGrow: p.value }} />)}
              </div>
              <ul className="wealth-parts">
                {wealth.parts.map((p) => (
                  <li key={p.name}><i />{p.name}<Amount value={p.value} hidden={hidden} /></li>
                ))}
              </ul>
            </section>
          </aside>
        </div>

        <section id="services" className="wrap open" aria-labelledby="services-title">
          <SectionHeader id="services-title" title="Finance, wealth and services" />
          <ul className="services">
            {services.map((s) => (
              <li key={s.name}>
                <button type="button" className="row" onClick={() => service(s.name)}>
                  <span className="tile"><Icon name={s.icon} /></span>
                  <span className="row-main"><strong>{s.name}</strong><small>{s.detail}</small></span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      </main>

      {panel && (
        <SidePanel key={panel.kind} title={PANEL_TITLE[panel.kind]} onClose={() => setPanel(null)}>
          {panel.kind === 'transfer' && (
            <form onSubmit={submit('Transfer ready. Approve it in the EI+ app.')}>
              <FromAccount />
              <Field label="To">
                <select required defaultValue="">
                  <option value="" disabled>Choose a beneficiary</option>
                  <option>Sara Ahmed, Emirates Islamic •••• 6204</option>
                  <option>Omar Khalid, Emirates NBD •••• 1187</option>
                </select>
              </Field>
              <AmountField />
              <Field label="Reference (optional)"><input type="text" maxLength={35} /></Field>
              <Button type="submit">Continue</Button>
            </form>
          )}
          {panel.kind === 'bill' && (
            <form onSubmit={submit('Payment ready. Approve it in the EI+ app.')}>
              <Field label="Biller or card">
                <select required defaultValue={panel.biller ?? ''}>
                  <option value="" disabled>Choose who to pay</option>
                  {['DEWA', 'du', 'Etisalat by e&', 'Salik', CREDIT_CARD].map((b) => <option key={b}>{b}</option>)}
                </select>
              </Field>
              <FromAccount />
              <AmountField value={panel.amount} />
              <Button type="submit">Continue</Button>
            </form>
          )}
          {panel.kind === 'beneficiary' && (
            <form onSubmit={submit('Beneficiary ready. Approve it in the EI+ app.')}>
              <Field label="Full name"><input type="text" required autoComplete="off" /></Field>
              <Field label="IBAN">
                <input type="text" required placeholder="AE00 0000 0000 0000 0000 000" pattern="[Aa][Ee]\d{2}( ?\d){19}" title="A UAE IBAN is AE followed by 21 digits" />
              </Field>
              <Field label="Nickname (optional)"><input type="text" /></Field>
              <Button type="submit">Add beneficiary</Button>
            </form>
          )}
          {panel.kind === 'service' && (
            <form onSubmit={submit('Request sent. We’ll reply in Messages and alerts.')}>
              <Field label="Service">
                <select required defaultValue={panel.name ?? ''}>
                  <option value="" disabled>Choose a service</option>
                  {panel.name && !services.some((s) => s.name === panel.name) && <option>{panel.name}</option>}
                  {services.map((s) => <option key={s.name}>{s.name}</option>)}
                </select>
              </Field>
              <Field label="How should we contact you?">
                <select><option>Message in online banking</option><option>Phone call</option></select>
              </Field>
              <Field label="Anything we should know? (optional)"><textarea rows={4} /></Field>
              <Button type="submit">Send request</Button>
            </form>
          )}
          {panel.kind === 'settings' && (
            <label className="setting">
              Hide balances
              <input type="checkbox" checked={hidden} onChange={(e) => setHidden(e.target.checked)} />
            </label>
          )}
          {panel.kind === 'profile' && (
            <>
              <Details rows={[['Name', customer.name], ['Banking', customer.tier], ['Mobile', '+971 5• ••• ••42'], ['Emirates ID', 'Expires 23 January 2027']]} />
              <Button variant="secondary" onClick={() => service('Update Emirates ID')}>Update Emirates ID</Button>
            </>
          )}
          {panel.kind === 'account' && (
            <>
              <div className="detail-amount"><Amount value={panel.account.balance} hidden={hidden} /></div>
              <Details rows={[['Account', panel.account.name], ['Type', panel.account.type], ['Number', panel.account.number]]} />
              <Button onClick={() => setPanel({ kind: 'transfer' })}>Transfer money</Button>
            </>
          )}
          {panel.kind === 'card' && (
            <>
              <div className="filters card-switch" role="group" aria-label="Choose a card">
                {cards.map((c) => (
                  <button key={c.id} type="button" aria-pressed={c.id === panel.card.id} onClick={() => setPanel({ kind: 'card', card: c })}>
                    {c.kind === 'credit' ? 'Credit' : 'Debit'} {c.number}
                  </button>
                ))}
              </div>
              <BankCard card={panel.card} locked={locked.includes(panel.card.id)} holder={customer.name} />
              <dl className="details">
                <div><dt>{panel.card.label}</dt><dd><Amount value={panel.card.amount} hidden={hidden} /></dd></div>
                {panel.card.kind === 'credit' && <div><dt>Available credit</dt><dd><Amount value={panel.card.available} hidden={hidden} /></dd></div>}
                <div><dt>{panel.card.kind === 'credit' ? 'Payment' : 'Linked to'}</dt><dd>{panel.card.detail}</dd></div>
              </dl>
              {panel.card.kind === 'credit' && <Button onClick={() => runAlert(0)}>Pay card</Button>}
              <Button
                variant="secondary"
                onClick={() => {
                  const { id } = panel.card
                  setLocked(locked.includes(id) ? locked.filter((l) => l !== id) : [...locked, id])
                }}
              >
                {locked.includes(panel.card.id) ? 'Unlock card' : 'Lock card'}
              </Button>
            </>
          )}
          {panel.kind === 'transaction' && (
            <>
              <div className="detail-amount"><Amount value={panel.tx.amount} hidden={hidden} signed /></div>
              <Details rows={[['Merchant', panel.tx.party], ['Description', panel.tx.detail], ['Date', panel.tx.date], ['Category', panel.tx.category]]} />
              <p className="detail-status"><StatusLabel status={panel.tx.status} /></p>
              <Button variant="secondary" onClick={() => service(`Query about ${panel.tx.party}, ${panel.tx.date}`)}>Report a problem</Button>
            </>
          )}
        </SidePanel>
      )}

      <div className="toast-area" role="status">{toast && <div className="toast">{toast}</div>}</div>
    </div>
  )
}

function Details({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="details">
      {rows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
    </dl>
  )
}

function FromAccount() {
  return (
    <Field label="From">
      <select>{[...accounts].reverse().map((a) => <option key={a.number}>{a.name} {a.number}</option>)}</select>
    </Field>
  )
}

function AmountField({ value }: { value?: string }) {
  return (
    <Field label="Amount (AED)">
      <input type="number" inputMode="decimal" min="1" step="0.01" required defaultValue={value} placeholder="0.00" />
    </Field>
  )
}
