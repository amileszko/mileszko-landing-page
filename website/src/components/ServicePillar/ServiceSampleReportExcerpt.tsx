import { Badge } from "@mileszko-landing-page/ui";

import { CockpitPanel } from "../Card";
import { H3, MonoLabel } from "../Header";

interface SampleReportExcerptContent {
  footnote: string
  items: SampleReportFinding[]
  labels: {
    fix: string
    risk: string
    where: string
  }
  lead: string
  tab: string
  title: string
}

interface SampleReportFinding {
  code: string
  fix: string
  meta: string
  priority: string
  risk: string
  title: string
  tone: "brand" | "neutral" | "signal"
  where: string
}

interface ServiceSampleReportExcerptProps {
  content: SampleReportExcerptContent
}

const ServiceSampleReportExcerpt = ({
  content,
}: ServiceSampleReportExcerptProps) => (
  <CockpitPanel tab={content.tab}>
    <div className="flex flex-col gap-5">
      <div className="flex max-w-3xl flex-col gap-1.5">
        <H3 className="text-h4 text-cockpit-ink">{content.title}</H3>
        <p className="text-sm leading-6 text-cockpit-muted">
          {content.lead}
        </p>
      </div>

      <ol className="flex flex-col gap-3">
        {
          content.items.map(item => (
            <li
              className="
                flex flex-col gap-3 rounded-sm border
                border-cockpit-border bg-cockpit-card p-4
                sm:p-5
              "
              key={item.code}
            >
              <div className="
                flex flex-wrap items-center justify-between gap-2
                border-b border-cockpit-border pb-3
              "
              >
                <div className="flex flex-wrap items-center gap-2">
                  <MonoLabel className="text-brand-bright">
                    {item.code}
                  </MonoLabel>
                  <Badge tone={item.tone}>{item.priority}</Badge>
                </div>
                <MonoLabel className="text-brand-bright">
                  {item.meta}
                </MonoLabel>
              </div>

              <p className="font-heading text-base font-semibold text-cockpit-ink">
                {item.title}
              </p>

              <dl className="
                grid gap-3
                md:grid-cols-3
              "
              >
                <div className="flex flex-col gap-1">
                  <dt className="
                    font-mono text-[11px] font-semibold tracking-wider text-cockpit-muted
                    uppercase
                  "
                  >
                    {content.labels.where}
                  </dt>
                  <dd className="text-sm leading-6 text-cockpit-ink/90">
                    {item.where}
                  </dd>
                </div>

                <div className="flex flex-col gap-1">
                  <dt className="
                    font-mono text-[11px] font-semibold tracking-wider text-cockpit-muted
                    uppercase
                  "
                  >
                    {content.labels.risk}
                  </dt>
                  <dd className="text-sm leading-6 text-cockpit-muted">
                    {item.risk}
                  </dd>
                </div>

                <div className="flex flex-col gap-1">
                  <dt className="
                    font-mono text-[11px] font-semibold tracking-wider text-cockpit-muted
                    uppercase
                  "
                  >
                    {content.labels.fix}
                  </dt>
                  <dd className="text-sm leading-6 text-cockpit-ink/90">
                    {item.fix}
                  </dd>
                </div>
              </dl>
            </li>
          ))
        }
      </ol>

      <p className="text-xs leading-5 text-cockpit-muted">
        {content.footnote}
      </p>
    </div>
  </CockpitPanel>
);

export {
  type SampleReportExcerptContent,
  type SampleReportFinding,
  ServiceSampleReportExcerpt,
  type ServiceSampleReportExcerptProps,
};
