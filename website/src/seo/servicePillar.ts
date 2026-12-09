import { type FAQPage, type Service } from "schema-dts";

import { getServiceById, type ServiceId } from "../constants/servicesCatalog";
import { buildFaqSchema, buildServiceSchema, type FaqItem } from "./schema";
import { buildSiteUrl } from "./url";

interface ServicePillarEntities {
  faq: FAQPage
  service: Service
}

interface ServicePillarEntitiesInput {
  baseUrl: string
  faqItems: FaqItem[]
  serviceId: ServiceId
}

const buildServicePillarEntities = ({
  baseUrl,
  faqItems,
  serviceId,
}: ServicePillarEntitiesInput): ServicePillarEntities => {
  const service = getServiceById(serviceId);
  const serviceUrl = buildSiteUrl(
    baseUrl,
    service.path,
  );
  const origin = new URL(baseUrl).origin;

  return {
    faq: buildFaqSchema(faqItems),
    service: buildServiceSchema({
      billing: service.billing,
      description: service.description,
      name: service.name,
      price: service.priceFrom,
      providerId: `${origin}/#business`,
      url: serviceUrl,
    }),
  };
};

export { buildServicePillarEntities, type ServicePillarEntitiesInput };
