import { type JSX } from "react";
import { useTranslation } from "react-i18next";

import { type ConfigurationDossierView } from "../configurationDossier";

interface ConfigurationDossierProps {
  dossier: ConfigurationDossierView | undefined
}

interface DefinitionRowProps {
  label: string
  value: string
}

const DefinitionRow = ({
  label,
  value,
}: DefinitionRowProps): JSX.Element => (
  <div
    className="
      grid grid-cols-1 items-baseline gap-1
      sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-4
    "
  >
    <dt className="m-0 text-sm">
      {label}
    </dt>
    <dd className="
      m-0 font-mono text-xs
      sm:whitespace-nowrap
    "
    >
      {value}
    </dd>
  </div>
);

const lineItemKey = (
  item: ConfigurationDossierView["lineItems"][number],
  index: number,
): string =>
  item.id ??
  `${item.label}:${item.priceDeltaLabel}:${index}`;

const ConfigurationDossier = ({
  dossier,
}: ConfigurationDossierProps): JSX.Element | undefined => {
  const { t } = useTranslation();

  if (!dossier) {
    return;
  }

  return (
    <section
      aria-labelledby="configuration-heading"
      className="
        my-4 rounded-sm border border-border-strong bg-canvas
        p-4
      "
      data-testid="configuration-dossier"
    >
      <h3
        className="mb-3 text-base font-semibold"
        id="configuration-heading"
      >
        {t("configuration:heading")}
      </h3>
      {
        dossier.moduleCode && (
          <p
            className="
              mb-1 font-mono text-xs tracking-wider text-brand
              uppercase
            "
          >
            {dossier.moduleCode}
          </p>
        )
      }
      {
        dossier.moduleTitle && (
          <p className="mb-3 text-base font-semibold">
            {dossier.moduleTitle}
          </p>
        )
      }
      {
        dossier.lineItems.length > 0 && (
          <dl className="m-0 grid gap-2">
            {
              dossier.lineItems.map((item, index) => (
                <DefinitionRow
                  key={lineItemKey(item, index)}
                  label={item.label}
                  value={item.priceDeltaLabel}
                />
              ))
            }
          </dl>
        )
      }
      {
        dossier.contextText && (
          <p className="mt-3 text-sm leading-relaxed text-ink-muted">
            <strong>
              {t("configuration:context")}
              :
              {" "}
            </strong>
            <span>
              {dossier.contextText}
            </span>
          </p>
        )
      }
      {
        dossier.summary && (
          <dl className="m-0">
            <div
              className="
                mt-3 grid gap-1 border-t border-dashed
                border-border-strong pt-3
              "
            >
              <dt className="text-xs text-ink-muted">
                {t("configuration:total")}
              </dt>
              <dd className="m-0 text-h4 font-semibold">
                {dossier.summary.total}
              </dd>
            </div>
            {
              dossier.summary.timeline && (
                <div className="mt-2">
                  <DefinitionRow
                    label={t("configuration:timeline")}
                    value={dossier.summary.timeline}
                  />
                </div>
              )
            }
            {
              dossier.summary.opex && (
                <div className="mt-2">
                  <DefinitionRow
                    label={t("configuration:opex")}
                    value={dossier.summary.opex}
                  />
                </div>
              )
            }
          </dl>
        )
      }
      {
        dossier.safeStart && (
          <p className="mt-3 text-sm leading-relaxed text-ink-muted">
            <strong>
              {t("configuration:safeStart")}
              :
              {" "}
            </strong>
            <span>
              {dossier.safeStart}
            </span>
          </p>
        )
      }
      {
        dossier.extraNote && (
          <p className="mt-3 text-sm leading-relaxed text-ink-muted">
            {dossier.extraNote}
          </p>
        )
      }
      {
        dossier.resumeUrl && (
          <a
            className="
              mt-3 inline-block text-sm font-semibold text-brand
              underline underline-offset-3
              focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand focus-visible:outline-solid
            "
            href={dossier.resumeUrl}
            rel="noopener noreferrer"
            target="_blank"
          >
            {t("configuration:openLink")}
          </a>
        )
      }
    </section>
  );
};

export { ConfigurationDossier };
