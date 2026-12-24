// Project-wide number formatting and chart series colors.
// Set these once per project; components and blocks read them from here.
// Bangladesh example: LOCALE = 'en-IN' (lakh grouping) or 'en-US', CURRENCY = 'BDT' → ৳1,500
export const LOCALE = 'en-US'
export const CURRENCY = 'USD'

// Chart series colors. CHART_COLORS[0] follows the brand hue (--color-brand-600 in index.css).
export const CHART_COLORS = ['#4f46e5', '#0d9488', '#d97706', '#e11d48', '#0284c7', '#7c3aed']

export const money = (n) => n.toLocaleString(LOCALE, { style: 'currency', currency: CURRENCY, currencyDisplay: 'narrowSymbol', maximumFractionDigits: n % 1 ? 2 : 0 })
/** Always two decimals: use it where amounts are added up or stacked in a column (cart, invoice, receipt, order table). */
export const moneyFixed = (n) => n.toLocaleString(LOCALE, { style: 'currency', currency: CURRENCY, currencyDisplay: 'narrowSymbol', minimumFractionDigits: 2, maximumFractionDigits: 2 })
/** Currency in compact notation for chart axes, e.g. ৳1.2K. */
export const moneyCompact = (n) => Intl.NumberFormat(LOCALE, { style: 'currency', currency: CURRENCY, currencyDisplay: 'narrowSymbol', notation: 'compact', maximumFractionDigits: 1 }).format(n)
export const compact = (n) => Intl.NumberFormat(LOCALE, { notation: 'compact', maximumFractionDigits: 1 }).format(n)
