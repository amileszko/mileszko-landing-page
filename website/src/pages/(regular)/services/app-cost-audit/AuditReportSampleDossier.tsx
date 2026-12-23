import { H3, LedgerCard, MonoLabel, SecondaryParagraph } from "@components";

interface AuditReportSampleDossierProps {
  footnote: string
  items: DossierItem[]
}

interface DossierItem {
  description: string
  meta: string
  number: string
  title: string
}

const AuditReportSampleDossier = ({
  footnote,
  items,
}: AuditReportSampleDossierProps) => (
  <div className="flex flex-col gap-3">
    <div className="
      grid gap-4
      md:grid-cols-2
    "
    >
      {
        items.map(item => (
          <LedgerCard
            className="h-full"
            key={item.number}
          >
            <div className="flex h-full flex-col gap-3">
              <div className="
                flex flex-wrap items-center justify-between gap-2
                border-b border-border pb-3
              "
              >
                <MonoLabel className="text-brand">
                  {item.number}
                </MonoLabel>
                <MonoLabel className="text-ink-muted">
                  {item.meta}
                </MonoLabel>
              </div>
              <H3 className="text-h4">{item.title}</H3>
              <SecondaryParagraph>
                {item.description}
              </SecondaryParagraph>
            </div>
          </LedgerCard>
        ))
      }
    </div>
    <p className="text-xs leading-5 text-ink-muted">
      {footnote}
    </p>
  </div>
);

export {
  AuditReportSampleDossier,
  type AuditReportSampleDossierProps,
  type DossierItem,
};
