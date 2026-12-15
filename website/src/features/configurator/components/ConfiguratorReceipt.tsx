import { ActionLabel, Button, CockpitPanel } from "@components";
import { cn } from "@mileszko-landing-page/ui/classNames";
import { Check, ChevronDown, Copy, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { usePageContext } from "vike-react/usePageContext";

import { trackEvent } from "../../../utils/gtmUtils";
import { TRACK_COOPERATION } from "../cooperation";
import {
  buildConfiguratorResumePath,
  type ConfiguratorState,
  type ConfiguratorSummary,
  SAFE_START_LABELS,
  TRACK_CATALOG,
} from "../index";
import { canRemoveLineItem } from "../state";
import { ConfiguratorSubmitForm } from "./ConfiguratorSubmitForm";

interface ConfiguratorReceiptProps {
  className?: string
  mode?: "full" | "summary"
  onJumpToSubmit?: () => void
  onRemoveLineItem: (optionId: string) => void
  onToggleSafeStart: () => void
  showTab?: boolean
  state: ConfiguratorState
  summary: ConfiguratorSummary
}

const ConfiguratorReceipt = ({
  className,
  mode = "summary",
  onJumpToSubmit,
  onRemoveLineItem,
  onToggleSafeStart,
  showTab = true,
  state,
  summary,
}: ConfiguratorReceiptProps) => {
  type CopyStatus = "copied" | "error" | "idle";

  const COLLAPSE_THRESHOLD = 4;
  const VISIBLE_COLLAPSED_COUNT = 2;
  const { locale } = usePageContext();
  const { t } = useTranslation(
    undefined,
    { lng: locale },
  );
  const [copyStatus, setCopyStatus] = useState<CopyStatus>("idle");
  const [isExpanded, setIsExpanded] = useState(false);
  const [isContextExpanded, setIsContextExpanded] = useState(false);
  const [recentIds, setRecentIds] = useState<string[]>([]);
  const lineItemsListId = useId();
  const previousIdsRef = useRef<string[]>([]);
  const trackRef = useRef(state.t);
  const cooperation = TRACK_COOPERATION[state.t];
  const lineItemIdsKey = summary.lineItems
    .map(item => item.id)
    .join("|");

  useEffect(
    () => {
      const currentIds = lineItemIdsKey === "" ?
        [] :
        lineItemIdsKey.split("|");

      if (trackRef.current !== state.t) {
        trackRef.current = state.t;
        previousIdsRef.current = currentIds;
        setRecentIds([]);
        setIsExpanded(false);
        setIsContextExpanded(false);
        return;
      }

      const previousIds = previousIdsRef.current;
      const addedIds = currentIds.filter(id => !previousIds.includes(id));

      previousIdsRef.current = currentIds;
      setRecentIds((current) => {
        const next = [
          ...[...addedIds].reverse(),
          ...current.filter(id => currentIds.includes(id)),
        ]
          .filter((id, index, array) => array.indexOf(id) === index)
          .slice(0, 4);

        return next.length === current.length &&
          next.every((id, index) => id === current[index]) ?
          current :
          next;
      });
    },
    [lineItemIdsKey, state.t],
  );

  const baseItem = summary.lineItems.find(item =>
    Object.values(TRACK_CATALOG[state.t].fields)
      .some(field => field.options?.some(option =>
        option.id === item.id && option.kind === "base"))) ??
        summary.lineItems[0];
  const previewIds = new Set<string>([baseItem.id]);

  for (const id of recentIds) {
    if (previewIds.size >= VISIBLE_COLLAPSED_COUNT) {
      break;
    }

    if (summary.lineItems.some(item => item.id === id)) {
      previewIds.add(id);
    }
  }

  for (
    let index = summary.lineItems.length - 1;
    index >= 0 && previewIds.size < VISIBLE_COLLAPSED_COUNT;
    index--
  ) {
    previewIds.add(summary.lineItems[index].id);
  }

  const previewItems = summary.lineItems.filter(item =>
    previewIds.has(item.id));
  const shouldCollapse = mode === "summary" &&
    summary.lineItems.length > COLLAPSE_THRESHOLD;
  const expandedItems = [
    ...previewItems,
    ...summary.lineItems.filter(item => !previewIds.has(item.id)),
  ];
  const visibleItems = shouldCollapse ?
    (isExpanded ? expandedItems : previewItems) :
    summary.lineItems;
  const hiddenCount = summary.lineItems.length - previewItems.length;
  const shouldCapContext = mode === "summary" &&
    summary.contextItems.length > 5;
  const visibleContextItems = shouldCapContext && !isContextExpanded ?
    summary.contextItems.slice(0, 4) :
    summary.contextItems;
  const hiddenContextCount = summary.contextItems.length -
    visibleContextItems.length;

  const safeStartLabel = state.t === "mvp" ?
    SAFE_START_LABELS.mvp :
    (state.t === "rescue" ? SAFE_START_LABELS.rescue : undefined);
  const safeStartChecked = state.t === "mvp" ?
    state.safeStart :
    (state.t === "rescue" && state.startMode === "diag_first");

  const handleCopyLink = async () => {
    try {
      const url = new URL(
        buildConfiguratorResumePath(state),
        globalThis.location.origin,
      );

      await navigator.clipboard.writeText(url.href);
      setCopyStatus("copied");
      trackEvent(
        "configurator_share_copy",
        {
          cooperation,
          form_type: "configurator",
        },
      );
    }
    catch {
      setCopyStatus("error");
    }
  };

  return (
    <CockpitPanel
      className={className}
      tab={showTab ? t("configurator:receipt.title") : undefined}
    >
      <div className="flex flex-col gap-1">
        <p className="
          font-mono text-xs font-semibold tracking-wider text-brand-bright
          uppercase
        "
        >
          {summary.moduleCode}
        </p>
        <h2 className="font-heading text-h4 font-semibold text-cockpit-ink">
          {summary.moduleTitle}
        </h2>
      </div>

      <ul
        className="mt-4 flex flex-col"
        id={lineItemsListId}
      >
        {
          visibleItems.map(item => (
            <li
              className="
                flex items-start justify-between gap-3 border-b
                border-cockpit-border py-2
                last:border-b-0
              "
              key={item.id}
            >
              <span className="text-sm leading-5 text-cockpit-ink">
                {item.label}
              </span>
              <span className="flex shrink-0 items-center gap-2">
                <span className="font-mono text-xs text-cockpit-muted">
                  {item.priceDeltaLabel}
                </span>
                {
                  canRemoveLineItem(state, item.id) && (
                    <button
                      aria-label={`${t("configurator:receipt.remove")}: ${item.label}`}
                      className="
                        inline-flex size-6 cursor-pointer items-center justify-center
                        rounded-sm text-cockpit-muted transition-colors
                        hover:text-brand-bright
                        focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-bright
                      "
                      onClick={
                        () => {
                          onRemoveLineItem(item.id);
                        }
                      }
                      type="button"
                    >
                      <X aria-hidden="true" className="size-3.5" strokeWidth={2} />
                    </button>
                  )
                }
              </span>
            </li>
          ))
        }
      </ul>

      {
        shouldCollapse && (
          <button
            aria-controls={lineItemsListId}
            aria-expanded={isExpanded}
            className="
              mt-2 flex w-full cursor-pointer items-center
              justify-between gap-2 rounded-sm border border-cockpit-border
              bg-cockpit-card/80 px-3 py-1.5 font-mono text-xs
              font-medium text-brand-bright transition-colors
              hover:border-brand-bright
              focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-bright
            "
            onClick={
              () => {
                setIsExpanded(current => !current);
              }
            }
            type="button"
          >
            <span>
              {
                isExpanded ?
                  t("configurator:receipt.collapseItems") :
                  t(
                    "configurator:receipt.showMoreItems",
                    { count: hiddenCount },
                  )
              }
            </span>
            <ChevronDown
              aria-hidden="true"
              className={
                cn(
                  "size-3.5 transition-transform",
                  isExpanded && "rotate-180",
                )
              }
              strokeWidth={2}
            />
          </button>
        )
      }

      {
        summary.contextItems.length > 0 && (
          <div className="mt-4">
            <p className="font-mono text-xs tracking-wider text-cockpit-muted uppercase">
              {t("configurator:receipt.context")}
            </p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {
                visibleContextItems.map(item => (
                  <li
                    className="
                      rounded-sm border border-cockpit-border bg-cockpit-card px-2.5
                      py-1 text-xs text-cockpit-ink
                    "
                    key={item}
                  >
                    {item}
                  </li>
                ))
              }
              {
                shouldCapContext && (
                  <li>
                    <button
                      aria-expanded={isContextExpanded}
                      aria-label={
                        isContextExpanded ?
                          t("configurator:receipt.collapseItems") :
                          t(
                            "configurator:receipt.showMoreItems",
                            { count: hiddenContextCount },
                          )
                      }
                      className="
                        rounded-sm border border-cockpit-border bg-cockpit-card px-2.5
                        py-1 text-xs font-semibold text-brand-bright transition-colors
                        hover:border-brand-bright
                        focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-bright
                      "
                      onClick={
                        () => {
                          setIsContextExpanded(current => !current);
                        }
                      }
                      type="button"
                    >
                      {isContextExpanded ? "−" : `+${hiddenContextCount}`}
                    </button>
                  </li>
                )
              }
            </ul>
          </div>
        )
      }

      <div className="
        mt-4 flex flex-col gap-3 border-t
        border-dashed border-cockpit-border pt-4
      "
      >
        <div>
          <p className="font-mono text-xs tracking-wider text-cockpit-muted uppercase">
            {t("configurator:receipt.investment")}
          </p>
          <p className="mt-1 font-heading text-h3 font-semibold text-cockpit-ink">
            {summary.totalLabel}
          </p>
        </div>
        <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 text-xs">
          <dt className="text-cockpit-muted">
            {t("configurator:receipt.timeline")}
          </dt>
          <dd className="text-right text-cockpit-ink">
            {summary.timelineLabel}
          </dd>
          {
            summary.opexLabel && (
              <>
                <dt className="text-cockpit-muted">
                  {t("configurator:receipt.opex")}
                </dt>
                <dd className="text-right text-cockpit-ink">
                  {summary.opexLabel}
                </dd>
              </>
            )
          }
        </dl>
      </div>

      {
        safeStartLabel && (
          <label className="
            mt-4 flex cursor-pointer items-start gap-3
            rounded-sm border border-cockpit-border bg-cockpit-card p-3
            text-xs leading-5 text-cockpit-muted
          "
          >
            <input
              checked={safeStartChecked}
              className="mt-0.5 size-4 shrink-0 accent-brand-bright"
              onChange={onToggleSafeStart}
              type="checkbox"
            />
            <span>{safeStartLabel}</span>
          </label>
        )
      }

      {
        summary.extraNoteLabel && (
          <p className="mt-3 text-xs leading-5 text-cockpit-muted">
            {summary.extraNoteLabel}
          </p>
        )
      }

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Button
          onClick={handleCopyLink}
          size="sm"
          type="button"
          variant="cta-cockpit-secondary"
        >
          {
            copyStatus === "copied" ?
              <Check aria-hidden="true" className="size-4" strokeWidth={2} /> :
              <Copy aria-hidden="true" className="size-4" strokeWidth={2} />
          }
          {
            copyStatus === "copied" ?
              t("configurator:receipt.copied") :
              t("configurator:receipt.copyLink")
          }
        </Button>
        <p
          aria-live="polite"
          className="text-xs text-cockpit-muted"
          role="status"
        >
          {
            copyStatus === "error" &&
            t("configurator:receipt.copyError")
          }
        </p>
      </div>

      {
        mode === "summary" && onJumpToSubmit && (
          <Button
            className="
              mt-3 hidden w-full
              lg:inline-flex
            "
            onClick={onJumpToSubmit}
            size="md"
            type="button"
            variant="cta-primary"
          >
            <ActionLabel direction="down">
              {t("configurator:receipt.jumpToSubmit")}
            </ActionLabel>
          </Button>
        )
      }

      <p className="mt-3 text-xs leading-5 text-cockpit-muted">
        {t("configurator:receipt.disclaimer")}
      </p>

      {
        mode === "full" && (
          <ConfiguratorSubmitForm
            className="mt-4"
            state={state}
          />
        )
      }
    </CockpitPanel>
  );
};

export { ConfiguratorReceipt };
