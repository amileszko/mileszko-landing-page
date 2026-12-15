import { ActionLabel, Button } from "@components";
import {
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@components/Dialog";
import { Dialog } from "@components/Dialog/Dialog";
import { cn } from "@mileszko-landing-page/ui/classNames";
import { Close } from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { usePageContext } from "vike-react/usePageContext";

import { type ConfiguratorState, type ConfiguratorSummary } from "../index";
import { ConfiguratorReceipt } from "./ConfiguratorReceipt";

interface MobileReceiptBarProps {
  hidden?: boolean
  onRemoveLineItem: (optionId: string) => void
  onToggleSafeStart: () => void
  state: ConfiguratorState
  summary: ConfiguratorSummary
}

const MobileReceiptBar = ({
  hidden = false,
  onRemoveLineItem,
  onToggleSafeStart,
  state,
  summary,
}: MobileReceiptBarProps) => {
  const { locale } = usePageContext();
  const { t } = useTranslation(
    undefined,
    { lng: locale },
  );
  const [open, setOpen] = useState(false);

  return (
    <>
      <div
        className={
          cn(
            `
              fixed inset-x-0 bottom-0 z-40 border-t
              border-cockpit-border bg-cockpit px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]
              text-cockpit-ink
              lg:hidden
            `,
            hidden && "hidden",
          )
        }
      >
        <div className="
          mx-auto flex max-w-6xl items-center justify-between
          gap-3
        "
        >
          <div className="min-w-0">
            <p className="
              font-mono text-xs font-semibold tracking-wider text-brand-bright
              uppercase
            "
            >
              {summary.moduleCode}
            </p>
            <p className="truncate font-heading text-sm font-semibold">
              {summary.totalLabel}
            </p>
            <p className="truncate font-mono text-xs text-cockpit-muted">
              {"• "}
              {summary.timelineLabel}
            </p>
          </div>
          <Button
            onClick={
              () => {
                setOpen(true);
              }
            }
            size="sm"
            type="button"
            variant="cta-primary"
          >
            <ActionLabel direction="up">
              {t("configurator:receipt.mobileSummary")}
            </ActionLabel>
          </Button>
        </div>
      </div>

      <Dialog
        onOpenChange={setOpen}
        open={open}
      >
        {
          open && (
            <DialogContent
              className="gap-0 p-0"
              position="bottom-sheet"
            >
              <DialogTitle className="sr-only">
                {t("configurator:receipt.title")}
              </DialogTitle>
              <DialogDescription className="sr-only">
                {summary.moduleTitle}
              </DialogDescription>
              <div className="
                sticky top-0 z-10 flex items-center
                justify-between border-b border-cockpit-border bg-cockpit px-4
                py-2.5
              "
              >
                <span className="
                  w-fit rounded-t-sm bg-brand px-3 py-1.5
                  font-mono text-xs font-semibold tracking-[0.04em] text-surface
                  uppercase
                "
                >
                  {t("configurator:receipt.title")}
                </span>
                <Close asChild>
                  <button
                    aria-label={t("configurator:receipt.close")}
                    className="
                      inline-flex size-8 cursor-pointer items-center justify-center
                      rounded-sm bg-cockpit-card text-cockpit-ink transition-colors
                      hover:text-brand-bright
                      focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-bright
                    "
                    type="button"
                  >
                    <X aria-hidden="true" className="size-4" strokeWidth={2} />
                  </button>
                </Close>
              </div>
              <ConfiguratorReceipt
                mode="full"
                onRemoveLineItem={onRemoveLineItem}
                onToggleSafeStart={onToggleSafeStart}
                showTab={false}
                state={state}
                summary={summary}
              />
            </DialogContent>
          )
        }
      </Dialog>
    </>
  );
};

export { MobileReceiptBar };
