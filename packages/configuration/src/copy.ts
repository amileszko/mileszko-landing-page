import copySource from "./copy.pl.json";

interface ConfiguratorCopy {
  advisory: {
    consultTimeline: string
    customQuote: string
    customTimeline: string
    retainerTimeline: string
  }
  configurator: {
    inboxFallback: string
    subjectPrefix: string
  }
  format: {
    currency: string
    customQuote: string
    day: string
    days: string
    from: string
    included: string
    netto: string
    oneTime: string
    perMonth: string
    perMonthNetto: string
    perUnit: string
    weeks: string
  }
}

const copy = copySource;

export { type ConfiguratorCopy, copy };
