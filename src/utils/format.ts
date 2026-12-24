export type CurrencyCode = 'USD' | 'EUR' | 'GBP'

const CURRENCY_META: Record<CurrencyCode, { symbol: string; rate: number }> = {
  USD: { symbol: '$', rate: 1 },
  EUR: { symbol: '€', rate: 0.92 },
  GBP: { symbol: '£', rate: 0.79 },
}

export function splitMoney(amountUsd: number, currency: CurrencyCode = 'USD', hidden = false) {
  const { symbol, rate } = CURRENCY_META[currency]
  if (hidden) {
    return {
      sign: '',
      symbol,
      whole: '•••••',
      cents: '.••',
    }
  }
  const converted = Math.abs(amountUsd) * rate
  const fixed = converted.toFixed(2)
  const [wholeRaw, cents] = fixed.split('.')
  const whole = Number(wholeRaw).toLocaleString('en-US')
  return {
    sign: amountUsd < 0 ? '-' : '',
    symbol,
    whole,
    cents: `.${cents}`,
  }
}

export function formatMoney(
  amountUsd: number,
  currency: CurrencyCode = 'USD',
  hidden = false,
  options?: { signed?: boolean; noCents?: boolean },
) {
  const { symbol, rate } = CURRENCY_META[currency]
  if (hidden) return `${symbol}••••`
  const converted = amountUsd * rate
  const abs = Math.abs(converted)
  const formatted = abs.toLocaleString('en-US', {
    minimumFractionDigits: options?.noCents ? 0 : 2,
    maximumFractionDigits: options?.noCents ? 0 : 2,
  })
  if (options?.signed) {
    return `${converted >= 0 ? '+' : '-'}${symbol}${formatted}`
  }
  return `${converted < 0 ? '-' : ''}${symbol}${formatted}`
}
