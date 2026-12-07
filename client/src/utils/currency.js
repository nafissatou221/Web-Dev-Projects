// Amounts are stored in XOF; conversion is only for display, exactly as before.
export function convertCurrency(amount, currency) {
  if (currency === 'EUR') return amount / 655;
  if (currency === 'USD') return amount / 586;
  return amount;
}

export function convertToXOF(amount, currency) {
  if (currency === 'EUR') return amount * 655;
  if (currency === 'USD') return amount * 586;
  return amount;
}

export function formatAmount(amount, currency) {
  return `${convertCurrency(Number(amount) || 0, currency).toFixed(2)} ${currency}`;
}
