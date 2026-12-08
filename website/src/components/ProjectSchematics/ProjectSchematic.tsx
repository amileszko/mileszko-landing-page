import {
  ArrowDown,
  ArrowRight,
  AudioLines,
  Cpu,
  Database,
  FileCheck,
  Globe,
  MailCheck,
  Mic,
  MonitorCheck,
  QrCode,
  Server,
  ShieldCheck,
  SlidersHorizontal,
  Utensils,
  Workflow,
} from "lucide-react";
import { useId } from "react";

import { Kicker } from "../Header";

const SCHEMATIC_ICONS = {
  AudioLines,
  Cpu,
  Database,
  FileCheck,
  Globe,
  MailCheck,
  Mic,
  MonitorCheck,
  QrCode,
  Server,
  ShieldCheck,
  SlidersHorizontal,
  Utensils,
  Workflow,
} as const;

interface ProjectSchematicProps {
  description: string
  kicker: string
  stages: SchematicStage[]
  summaryBadge: string
  title: string
}

interface SchematicStage {
  detail: string
  icon: string
  layerLabel: string
  note?: string
  stack: string[]
  step: string
  title: string
}

const ProjectSchematic = ({
  description,
  kicker,
  stages,
  summaryBadge,
  title,
}: ProjectSchematicProps) => {
  const descriptionId = useId();

  return (
    <section
      aria-describedby={descriptionId}
      aria-label={title}
      className="
        w-full overflow-hidden rounded-sm border border-cockpit-border
        bg-cockpit text-cockpit-ink
      "
    >
      <p className="sr-only" id={descriptionId}>{description}</p>
      <div className="
        flex flex-wrap items-center justify-between gap-2
        border-b border-cockpit-border px-4 py-3
        sm:px-5
      "
      >
        <div className="flex min-w-0 flex-col gap-1">
          <Kicker className="text-brand-bright">{kicker}</Kicker>
          <p className="text-sm font-semibold text-cockpit-ink">{title}</p>
        </div>
        <span className="
          rounded-xs border border-cockpit-border bg-cockpit-card px-2.5
          py-1 font-mono text-[11px] text-brand-bright
        "
        >
          {summaryBadge}
        </span>
      </div>

      <ol className="
        flex flex-col gap-3 p-4
        sm:p-5
        md:grid md:grid-cols-2
        lg:grid-cols-4 lg:gap-8
      "
      >
        {
          stages.map((stage, index) => {
            type SchematicIconName = keyof typeof SCHEMATIC_ICONS;
            const Icon = SCHEMATIC_ICONS[stage.icon as SchematicIconName];

            return (
              <li
                className="relative flex flex-col"
                data-stage={stage.step}
                key={stage.step}
              >
                <div className="
                  flex flex-1 flex-col gap-3 rounded-sm
                  border border-cockpit-border bg-cockpit-card p-4
                "
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="
                      font-mono text-[10px] font-semibold tracking-wider text-brand-bright
                      uppercase
                    "
                    >
                      {stage.step}
                      {" // "}
                      {stage.layerLabel}
                    </span>
                    <span className="
                      flex size-8 shrink-0 items-center justify-center
                      rounded-sm border border-brand-bright/30 bg-brand/15 text-brand-bright
                    "
                    >
                      <Icon
                        aria-hidden="true"
                        className="size-4"
                        strokeWidth={1.75}
                      />
                    </span>
                  </div>

                  <h3 className="font-heading text-sm leading-snug font-semibold text-cockpit-ink">
                    {stage.title}
                  </h3>

                  <ul className="flex flex-wrap gap-1.5">
                    {
                      stage.stack.map(item => (
                        <li
                          className="
                            rounded-xs border border-cockpit-border bg-cockpit px-2
                            py-0.5 font-mono text-[11px] text-brand-bright/90
                          "
                          key={item}
                        >
                          {item}
                        </li>
                      ))
                    }
                  </ul>

                  <p className="text-xs leading-5 text-cockpit-muted">
                    {stage.detail}
                  </p>

                  {
                    stage.note && (
                      <p className="
                        mt-auto rounded-xs border border-warning-400/40 bg-warning-400/10
                        px-2.5 py-2 font-mono text-[10px] leading-4
                        text-warning-200
                      "
                      >
                        {stage.note}
                      </p>
                    )
                  }
                </div>

                {
                  index < stages.length - 1 && (
                    <ArrowDown
                      aria-hidden="true"
                      className="
                        mx-auto mt-3 size-4 shrink-0 text-brand-bright/70
                        md:hidden
                      "
                      strokeWidth={1.75}
                    />
                  )
                }
                {
                  index < stages.length - 1 && (
                    <ArrowRight
                      aria-hidden="true"
                      className="
                        absolute top-1/2 left-[calc(100%+1rem)] hidden size-4
                        -translate-x-1/2 -translate-y-1/2 text-brand-bright/70
                        lg:block
                      "
                      strokeWidth={1.75}
                    />
                  )
                }
              </li>
            );
          })
        }
      </ol>
    </section>
  );
};

export {
  ProjectSchematic,
  type ProjectSchematicProps,
  type SchematicStage,
};
