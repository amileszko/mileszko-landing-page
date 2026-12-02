interface Money {
  currency: string
  value: number
}

const CURRENCY_SYMBOLS: Record<string, string> = {
  EUR: "€",
  PLN: "zł",
};

const THOUSANDS_PATTERN = /\B(?=(\d{3})+(?!\d))/g;

const formatAmount = (value: number): string => String(value)
  .replaceAll(THOUSANDS_PATTERN, " ");

const formatMoney = (money: Money): string => {
  const currency = money.currency.toUpperCase();

  return `${formatAmount(money.value)} ${CURRENCY_SYMBOLS[currency] ?? currency}`;
};

export { formatMoney, type Money };
