import type { Currency } from "./db/schema";

/** Display rates only. All stored amounts are integer XOF. */
export const RATES: Record<Currency, { divisor: number; symbol: string }> = {
  XOF: { divisor: 1, symbol: "XOF" },
  EUR: { divisor: 655, symbol: "€" },
  USD: { divisor: 586, symbol: "$" },
};

export function fromXof(amountXof: number, currency: Currency): number {
  return amountXof / RATES[currency].divisor;
}

export function toXof(amount: number, currency: Currency): number {
  return Math.round(amount * RATES[currency].divisor);
}

export function formatMoney(amountXof: number, currency: Currency): string {
  const value = fromXof(amountXof, currency);
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency === "XOF" ? "XOF" : currency,
    maximumFractionDigits: currency === "XOF" ? 0 : 2,
  }).format(value);
}

export function currencyLabel(currency: Currency): string {
  return RATES[currency].symbol;
}
