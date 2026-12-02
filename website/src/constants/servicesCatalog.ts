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

interface ServiceTier extends ServiceTierSource {
  priceLabel: string
}

interface ServiceTierSource {
  id: string
  name: string
  priceFrom: Money
  timeline: string
}

const formatModuleCode = (index: number): string =>
  `MOD. ${String(index + 1)
    .padStart(2, "0")}`;

const formatPriceLabel = (
  price: Money,
  billing: ServiceBilling,
  isFromPrice: boolean,
): string => {
  const unit = billing === "monthly" ? "/mies." : "";
  const amount = `${formatMoney(price)}${unit} netto`;

  return isFromPrice ? `od ${amount}` : amount;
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
      priceLabel: formatPriceLabel(
        tier.priceFrom,
        service.billing,
        true,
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

export {
  type EntryTier,
  getServiceById,
  type ServiceBilling,
  type ServiceDefinition,
  type ServiceId,
  servicesById,
  servicesCatalog,
  type ServiceTier,
};
