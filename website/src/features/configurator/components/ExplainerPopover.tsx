import { cn } from "@mileszko-landing-page/ui/classNames";
import { Info } from "lucide-react";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { useTranslation } from "react-i18next";

interface ExplainerPopoverProps {
  className?: string
  label: string
  text: string
}

const ExplainerPopover = ({
  className,
  label,
  text,
}: ExplainerPopoverProps) => {
  const { t } = useTranslation("configurator");
  const [open, setOpen] = useState(false);
  const [pinned, setPinned] = useState(false);
  const panelId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const close = useCallback(() => {
    setPinned(false);
    setOpen(false);
  }, []);

  useEffect(
    () => {
      if (!open) {
        return;
      }

      const handlePointerDown = (event: PointerEvent) => {
        if (!containerRef.current?.contains(event.target as Node)) {
          close();
        }
      };

      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === "Escape") {
          close();
          triggerRef.current?.focus();
        }
      };

      document.addEventListener(
        "pointerdown",
        handlePointerDown,
      );
      document.addEventListener(
        "keydown",
        handleKeyDown,
      );

      return () => {
        document.removeEventListener(
          "pointerdown",
          handlePointerDown,
        );
        document.removeEventListener(
          "keydown",
          handleKeyDown,
        );
      };
    },
    [
      close,
      open,
    ],
  );

  return (
    <div
      className={cn("relative inline-flex", className)}
      onMouseEnter={
        () => {
          if (!pinned) {
            setOpen(true);
          }
        }
      }
      onMouseLeave={
        () => {
          if (!pinned) {
            setOpen(false);
          }
        }
      }
      ref={containerRef}
    >
      <button
        aria-controls={panelId}
        aria-describedby={open ? panelId : undefined}
        aria-expanded={open}
        aria-label={t("option.explainerLabel", { label })}
        className="
          inline-flex size-6 cursor-pointer items-center justify-center
          rounded-full border border-border bg-surface text-ink-muted
          transition-colors duration-200
          hover:border-brand hover:text-brand
          focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand
        "
        onBlur={
          (event) => {
            const relatedTarget = event.relatedTarget;

            if (
              !(relatedTarget instanceof Node) ||
              !containerRef.current?.contains(relatedTarget)
            ) {
              close();
            }
          }
        }
        onClick={
          () => {
            if (pinned) {
              close();
            }
            else {
              setPinned(true);
              setOpen(true);
            }
          }
        }
        onFocus={
          () => {
            setOpen(true);
          }
        }
        ref={triggerRef}
        type="button"
      >
        <Info aria-hidden="true" className="size-3.5" strokeWidth={2} />
      </button>
      <div
        className="
          absolute top-full right-0 z-20 mt-2
          w-72 max-w-[calc(100vw-2rem)] rounded-sm border border-border
          bg-surface p-3 text-sm leading-6 text-ink-secondary
          shadow-lg
        "
        hidden={!open}
        id={panelId}
        role="note"
      >
        {text}
      </div>
    </div>
  );
};

export { ExplainerPopover };
