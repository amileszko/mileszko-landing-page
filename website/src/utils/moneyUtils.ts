interface Money {
  currency: string
  value: number
}

const CURRENCY_SYMBOLS: Record<string, string> = {
  EUR: "€",
  PLN: "zł",
};

const NON_BREAKING_SPACE = "\u{00A0}";

const numberFormatter = new Intl.NumberFormat(
  "pl-PL",
  {
    maximumFractionDigits: 2,
    useGrouping: true,
  },
);

const formatAmount = (value: number): string =>
  numberFormatter.format(value)
    .replaceAll(/\s/g, () => NON_BREAKING_SPACE);

const formatMoney = (money: Money): string => {
  const currency = money.currency.toUpperCase();

  return `${formatAmount(money.value)}${NON_BREAKING_SPACE}${CURRENCY_SYMBOLS[currency] ?? currency}`;
};

export { formatMoney, type Money };
