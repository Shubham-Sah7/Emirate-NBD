// Customer, accounts, cards and the first six transactions match the mobile dashboard in ../dashboards/src/data.ts.
export const customer = { name: 'Shubham', tier: 'Personal Banking' }
export const today = new Date(2026, 11, 24)

export interface Account { name: string; type: string; number: string; balance: number; icon: string }
export const accounts: Account[] = [
  { name: 'Savings Account', type: 'Savings', number: '•••• 7315', balance: 25000, icon: 'savings' },
  { name: 'Current Account', type: 'Current', number: '•••• 2048', balance: 20250, icon: 'account_balance' },
]

export interface Card {
  id: string
  kind: 'credit' | 'debit'
  name: string
  number: string
  tier: string
  expiry: string
  label: string
  amount: number
  detail: string
  available: number
}
export const cards: Card[] = [
  { id: 'credit', kind: 'credit', name: 'Visa Signature Credit Card', number: '•••• 4821', tier: 'Signature', expiry: '09/29', label: 'Outstanding', amount: 3480.5, detail: 'Due 5 Jan', available: 21519.5 },
  { id: 'debit', kind: 'debit', name: 'Visa Debit Card', number: '•••• 9067', tier: 'Debit', expiry: '06/30', label: 'Available', amount: 20250, detail: 'Current Account', available: 20250 },
]

export type Status = 'Completed' | 'Pending' | 'Declined'
export interface Transaction { party: string; detail: string; category: string; date: string; amount: number; status: Status; icon: string }
export const transactions: Transaction[] = [
  { party: 'Carrefour', detail: 'Credit card purchase', category: 'Groceries', date: 'Today', amount: -186.45, status: 'Pending', icon: 'shopping_cart' },
  { party: 'Meridian Trading LLC', detail: 'Monthly salary', category: 'Income', date: '23 Dec', amount: 18500, status: 'Completed', icon: 'work' },
  { party: 'DEWA', detail: 'Electricity and water bill', category: 'Utilities', date: '22 Dec', amount: -642.3, status: 'Completed', icon: 'bolt' },
  { party: 'Sara Ahmed', detail: 'Local transfer', category: 'Transfer', date: '21 Dec', amount: -1500, status: 'Completed', icon: 'person' },
  { party: 'Careem', detail: 'Debit card purchase', category: 'Transport', date: '20 Dec', amount: -38.5, status: 'Completed', icon: 'local_taxi' },
  { party: 'Noon', detail: 'Credit card purchase', category: 'Shopping', date: '19 Dec', amount: -249, status: 'Declined', icon: 'shopping_bag' },
  { party: 'Salik', detail: 'Toll account top-up', category: 'Transport', date: '18 Dec', amount: -100, status: 'Completed', icon: 'directions_car' },
  { party: 'Dar Al Ber Society', detail: 'Monthly donation', category: 'Charity', date: '17 Dec', amount: -200, status: 'Completed', icon: 'volunteer_activism' },
  { party: 'ADNOC', detail: 'Credit card purchase', category: 'Fuel', date: '16 Dec', amount: -142, status: 'Completed', icon: 'local_gas_station' },
  { party: 'Aster Pharmacy', detail: 'Debit card purchase', category: 'Health', date: '15 Dec', amount: -86.75, status: 'Completed', icon: 'health_and_safety' },
]

export const alerts = [
  { title: 'Card payment due 5 January', detail: 'AED 3,480.50 on card •••• 4821', action: 'Pay now', icon: 'event', urgent: true },
  { title: 'Emirates ID expires in 30 days', detail: 'Update it to keep full access', action: 'Update', icon: 'description', urgent: false },
  { title: 'December statement is ready', detail: 'Current Account •••• 2048', action: 'View', icon: 'mail', urgent: false },
]

export const wealth = {
  total: 62400,
  change: 980,
  percent: '1.6%',
  parts: [
    { name: 'Wakala deposit', value: 30000 },
    { name: 'Sukuk and funds', value: 24150 },
    { name: 'Gold account', value: 8250 },
  ],
}

export const services = [
  { name: 'Personal finance', detail: 'Shariah-compliant, fixed instalments', icon: 'request_quote' },
  { name: 'Home finance', detail: 'Buy, build or refinance', icon: 'home_work' },
  { name: 'Takaful', detail: 'Family, home and motor cover', icon: 'shield' },
  { name: 'Zakat and charity', detail: 'Calculate and give', icon: 'volunteer_activism' },
  { name: 'Wakala deposits', detail: 'Expected profit, chosen term', icon: 'savings' },
  { name: 'Sukuk and funds', detail: 'Browse and invest', icon: 'query_stats' },
  { name: 'Statements and letters', detail: 'Download or request', icon: 'description' },
  { name: 'Foreign exchange', detail: 'Rates and transfers abroad', icon: 'currency_exchange' },
]
