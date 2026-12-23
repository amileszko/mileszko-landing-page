import { useTranslation } from "react-i18next";

import { ActionLabel } from "../ActionLabel";
import { LedgerCard } from "../Card";
import { H3, Kicker } from "../Header";
import { Link } from "../Link";
import { SecondaryParagraph } from "../Paragraph";

interface ServiceRelatedServiceItem {
  description: string
  eyebrow: string
  linkLabel: string
  target: ServiceRelatedTarget
  title: string
}

interface ServiceRelatedServicesContent {
  eyebrow: string
  items: ServiceRelatedServiceItem[]
}

interface ServiceRelatedServicesProps {
  content: ServiceRelatedServicesContent
}

type ServiceRelatedTarget =
  | "serviceAdvisory" |
  "serviceAi" |
  "serviceAudit" |
  "serviceMvp" |
  "serviceRescue";

const ServiceRelatedServices = ({
  content,
}: ServiceRelatedServicesProps) => {
  const { t } = useTranslation();

  const resolveHref = (target: ServiceRelatedTarget): string => {
    const map: Record<ServiceRelatedTarget, string> = {
      serviceAdvisory: t("paths:serviceAdvisory"),
      serviceAi: t("paths:serviceAi"),
      serviceAudit: t("paths:serviceAudit"),
      serviceMvp: t("paths:serviceMvp"),
      serviceRescue: t("paths:serviceRescue"),
    };

    return map[target];
  };

  return (
    <div className="flex w-full flex-col gap-3">
      <Kicker>{content.eyebrow}</Kicker>
      <div className="
        grid gap-4
        md:grid-cols-2
      "
      >
        {
          content.items.map(item => (
            <LedgerCard
              className="h-full"
              key={item.title}
              meta={item.eyebrow}
            >
              <div className="flex h-full flex-col gap-3">
                <H3 className="text-h4">{item.title}</H3>
                <SecondaryParagraph>
                  {item.description}
                </SecondaryParagraph>
                <Link
                  className="mt-auto w-fit pt-1"
                  href={resolveHref(item.target)}
                  variant="cta-link"
                >
                  <ActionLabel>{item.linkLabel}</ActionLabel>
                </Link>
              </div>
            </LedgerCard>
          ))
        }
      </div>
    </div>
  );
};

export {
  type ServiceRelatedServiceItem,
  ServiceRelatedServices,
  type ServiceRelatedServicesContent,
  type ServiceRelatedServicesProps,
  type ServiceRelatedTarget,
};
