import { CockpitPanel, H3, MonoLabel } from "@components";

interface AuditReportSampleDossierProps {
  badge: string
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
  badge,
  footnote,
  items,
}: AuditReportSampleDossierProps) => (
  <CockpitPanel tab={badge}>
    <div className="
      grid gap-4
      md:grid-cols-2
    "
    >
      {
        items.map(item => (
          <div
            className="
              flex h-full flex-col gap-3 rounded-sm
              border border-cockpit-border bg-cockpit-card p-5
            "
            key={item.number}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <MonoLabel className="text-brand-bright">
                {item.number}
              </MonoLabel>
              <MonoLabel className="text-cockpit-muted">
                {item.meta}
              </MonoLabel>
            </div>
            <H3 className="text-h4 text-cockpit-ink">{item.title}</H3>
            <p className="text-sm leading-6 text-cockpit-muted">
              {item.description}
            </p>
          </div>
        ))
      }
    </div>
    <p className="mt-5 text-xs leading-5 text-cockpit-muted">
      {footnote}
    </p>
  </CockpitPanel>
);

export {
  AuditReportSampleDossier,
  type AuditReportSampleDossierProps,
  type DossierItem,
};
