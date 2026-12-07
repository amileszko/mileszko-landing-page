import { H3, LedgerCard, SecondaryParagraph } from "@components";
import { Check, ShieldCheck } from "lucide-react";
import { useId } from "react";

interface AiPrivacyAndRagMatrixProps {
  bestForLabel: string
  diagramDescription: string
  diagramTitle: string
  footnote: string
  nodes: MatrixNode[]
  tiers: MatrixTier[]
}

interface MatrixNode {
  description: string
  label: string
  title: string
}

interface MatrixTier {
  bestFor: string
  cost: string
  description: string
  features: string[]
  guarantee: string
  level: string
  name: string
  subtitle: string
}

const AiPrivacyAndRagMatrix = ({
  bestForLabel,
  diagramDescription,
  diagramTitle,
  footnote,
  nodes,
  tiers,
}: AiPrivacyAndRagMatrixProps) => {
  const titleId = useId();
  const descriptionId = useId();

  return (
    <figure
      aria-describedby={descriptionId}
      aria-labelledby={titleId}
      className="flex w-full flex-col gap-6"
    >
      <div className="
        rounded-sm border border-border bg-surface p-5
        md:p-6
      "
      >
        <div className="flex max-w-3xl flex-col gap-2">
          <p
            className="
              font-mono text-[10px] font-semibold tracking-wider text-brand
              uppercase
            "
            id={titleId}
          >
            {diagramTitle}
          </p>
          <p
            className="text-sm leading-6 text-ink-secondary"
            id={descriptionId}
          >
            {diagramDescription}
          </p>
        </div>

        <ol className="
          mt-6 grid gap-4
          md:grid-cols-4
        "
        >
          {
            nodes.map((node, index) => (
              <li
                className="
                  flex flex-col gap-2 border-l-2 border-brand/40
                  pl-4
                  md:border-t-2 md:border-l-0 md:pt-4 md:pl-0
                "
                key={node.label}
              >
                <span className="
                  font-mono text-[10px] font-semibold tracking-wider text-brand
                  uppercase
                "
                >
                  {
                    String(index + 1)
                      .padStart(2, "0")
                  }
                  {" // "}
                  {node.label}
                </span>
                <p className="font-heading text-sm font-semibold text-ink">
                  {node.title}
                </p>
                <p className="text-xs leading-5 text-ink-muted">
                  {node.description}
                </p>
              </li>
            ))
          }
        </ol>
      </div>

      <div className="
        grid gap-4
        lg:grid-cols-3
      "
      >
        {
          tiers.map(tier => (
            <LedgerCard
              className="h-full"
              footer={tier.cost}
              key={tier.level}
              meta={tier.level}
            >
              <div className="flex h-full flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <p className="font-mono text-[10px] tracking-wider text-ink-muted uppercase">
                    {tier.subtitle}
                  </p>
                  <H3 className="text-h4">{tier.name}</H3>
                  <SecondaryParagraph>
                    {tier.description}
                  </SecondaryParagraph>
                </div>

                <div className="
                  flex items-start gap-2 rounded-sm border
                  border-brand-border bg-brand-soft px-3 py-2
                "
                >
                  <ShieldCheck
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0 text-brand"
                    strokeWidth={2}
                  />
                  <span className="text-xs leading-5 font-medium text-brand">
                    {tier.guarantee}
                  </span>
                </div>

                <div>
                  <p className="font-mono text-[10px] tracking-wider text-ink-muted uppercase">
                    {bestForLabel}
                  </p>
                  <p className="mt-1 text-sm leading-6 text-ink-secondary">
                    {tier.bestFor}
                  </p>
                </div>

                <ul className="flex flex-col gap-2">
                  {
                    tier.features.map(feature => (
                      <li
                        className="flex gap-2 text-sm leading-6 text-ink-secondary"
                        key={feature}
                      >
                        <Check
                          aria-hidden="true"
                          className="mt-1 size-4 shrink-0 text-brand"
                          strokeWidth={2}
                        />
                        {feature}
                      </li>
                    ))
                  }
                </ul>
              </div>
            </LedgerCard>
          ))
        }
      </div>

      <figcaption className="text-xs leading-5 text-ink-muted">
        {footnote}
      </figcaption>
    </figure>
  );
};

export {
  AiPrivacyAndRagMatrix,
  type AiPrivacyAndRagMatrixProps,
  type MatrixNode,
  type MatrixTier,
};
