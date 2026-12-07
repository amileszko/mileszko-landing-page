import { type Graph } from "schema-dts";

import { getServiceById, type ServiceId } from "../constants/servicesCatalog";
import {
  type BreadcrumbItem,
  buildBreadcrumbSchema,
  buildFaqSchema,
  buildServiceSchema,
  type FaqItem,
} from "./schema";
import { buildSiteUrl } from "./url";

interface ServicePillarSchemaInput {
  baseUrl: string
  faqItems: FaqItem[]
  homeLabel: string
  includeBreadcrumb?: boolean
  offerLabel: string
  offerPath: string
  serviceId: ServiceId
}

const buildServicePillarSchema = ({
  baseUrl,
  faqItems,
  homeLabel,
  includeBreadcrumb = true,
  offerLabel,
  offerPath,
  serviceId,
}: ServicePillarSchemaInput): Graph => {
  const service = getServiceById(serviceId);
  const serviceUrl = buildSiteUrl(
    baseUrl,
    service.path,
  );
  const origin = new URL(baseUrl).origin;
  const breadcrumbItems: BreadcrumbItem[] = [
    {
      name: homeLabel,
      url: buildSiteUrl(baseUrl, "/"),
    },
    {
      name: offerLabel,
      url: buildSiteUrl(baseUrl, offerPath),
    },
    {
      name: service.name,
      url: serviceUrl,
    },
  ];

  return {
    "@context": "https://schema.org",
    "@graph": [
      buildServiceSchema({
        description: service.description,
        name: service.name,
        price: service.priceFrom,
        providerId: `${origin}/#business`,
        url: serviceUrl,
      }),
      buildFaqSchema(faqItems),
      ...(includeBreadcrumb ?
        [buildBreadcrumbSchema(
          serviceUrl,
          breadcrumbItems,
        )] :
        []),
    ],
  };
};

export { buildServicePillarSchema, type ServicePillarSchemaInput };
