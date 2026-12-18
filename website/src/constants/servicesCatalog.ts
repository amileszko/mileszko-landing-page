import plPaths from "../i18n/pl/paths.json";
import { getRouteByPathname } from "../routes";
import { formatMoney, type Money } from "../utils/moneyUtils";
import servicesCatalogSource from "./servicesCatalog.json";

interface EntryTier extends EntryTierSource {
  priceLabel: string
}

interface EntryTierSource {
  creditedOnProceed: boolean
  isFromPrice: boolean
  name: string
  price: Money
  timeline: string
}

type ServiceBilling = "monthly" | "project";

interface ServiceDefinition extends Omit<ServiceSource, "entryTier" | "tiers"> {
  entryTier: EntryTier
  module: string
  priceFromLabel: string
  tiers: ServiceTier[]
}

type ServiceId = "advisory" | "ai" | "audit" | "mvp" | "rescue";

interface ServiceSource {
  billing: ServiceBilling
  deliverables: string[]
  description: string
  entryTier: EntryTierSource
  id: ServiceId
  name: string
  path: string
  priceFrom: Money
  primaryTimeline: string
  tiers: ServiceTierSource[]
}

interface ServiceTier {
  id: string
  isFromPrice?: boolean
  name: string
  priceFrom?: Money
  priceLabel: string
  timeline: string
}

interface ServiceTierSource {
  id: string
  isFromPrice?: boolean
  name: string
  priceFrom?: Money
  priceLabel?: string
  timeline: string
}

const formatModuleCode = (index: number): string =>
  `MOD. ${String(index + 1)
    .padStart(2, "0")}`;

const NO_BREAK_SPACE = "\u{00A0}";

const formatPriceLabel = (
  price: Money,
  billing: ServiceBilling,
  isFromPrice: boolean,
): string => {
  const unit = billing === "monthly" ? "/mies." : "";
  const amount = `${formatMoney(price)}${unit}${NO_BREAK_SPACE}netto`;

  return isFromPrice ? `od ${amount}` : amount;
};

const formatTierPriceLabel = (
  tier: ServiceTierSource,
  billing: ServiceBilling,
): string => {
  if (tier.priceFrom) {
    return formatPriceLabel(
      tier.priceFrom,
      billing,
      tier.isFromPrice ?? true,
    );
  }

  if (tier.priceLabel) {
    return tier.priceLabel;
  }

  throw new Error(`Missing price for service tier: ${tier.id}`);
};

const servicesSource = servicesCatalogSource.services as ServiceSource[];

const servicesCatalog: readonly ServiceDefinition[] = servicesSource.map(
  (service, index) => ({
    ...service,
    entryTier: {
      ...service.entryTier,
      priceLabel: formatPriceLabel(
        service.entryTier.price,
        "project",
        service.entryTier.isFromPrice,
      ),
    },
    module: formatModuleCode(index),
    priceFromLabel: formatPriceLabel(
      service.priceFrom,
      service.billing,
      true,
    ),
    tiers: service.tiers.map(tier => ({
      ...tier,
      priceLabel: formatTierPriceLabel(
        tier,
        service.billing,
      ),
    })),
  }),
);

const servicesById = Object.fromEntries(
  servicesCatalog.map(service => [
    service.id,
    service,
  ]),
) as Record<ServiceId, ServiceDefinition>;

const getServiceById = (id: ServiceId): ServiceDefinition => servicesById[id];

const PUBLISHED_SERVICE_PAGE_IDS = new Set<ServiceId>([
  "advisory",
  "ai",
  "audit",
  "mvp",
  "rescue",
]);

const getServicePublicPath = (
  service: Pick<ServiceDefinition, "id" | "path">,
): string =>
  PUBLISHED_SERVICE_PAGE_IDS.has(service.id) &&
  getRouteByPathname(service.path) ?
    service.path :
    `${plPaths.offer}#mod-${service.id}`;

export {
  type EntryTier,
  formatTierPriceLabel,
  getServiceById,
  getServicePublicPath,
  type ServiceBilling,
  type ServiceDefinition,
  type ServiceId,
  servicesById,
  servicesCatalog,
  type ServiceTier,
  type ServiceTierSource,
};
