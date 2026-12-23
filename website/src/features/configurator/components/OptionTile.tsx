import { cn } from "@mileszko-landing-page/ui/classNames";
import { Info, Minus, Plus } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { type OptionDefinition } from "../index";

interface OptionTileProps {
  inputType: "multi" | "single"
  maxQuantity?: number
  metaLabel?: string
  name: string
  onQuantityChange?: (quantity: number) => void
  onSelect: () => void
  option: OptionDefinition
  priceLabel: string
  quantity?: number
  quantityLabel?: string
  selected: boolean
}

const OptionTile = ({
  inputType,
  maxQuantity,
  metaLabel,
  name,
  onQuantityChange,
  onSelect,
  option,
  priceLabel,
  quantity = 1,
  quantityLabel,
  selected,
}: OptionTileProps) => {
  const { t } = useTranslation("configurator");
  const inputId = useId();
  const explainerId = useId();
  const [explainerOpen, setExplainerOpen] = useState(false);
  const tileRef = useRef<HTMLDivElement>(null);
  const explainerTriggerRef = useRef<HTMLButtonElement>(null);
  const showQuantityStepper = selected &&
    typeof maxQuantity === "number" &&
    maxQuantity > 1 &&
    Boolean(onQuantityChange);
  const stepperPrompt = quantityLabel ?
    t(
      "option.quantityLabelNamed",
      {
        label: quantityLabel,
        max: maxQuantity,
      },
    ) :
    t(
      "option.quantityLabel",
      { max: maxQuantity },
    );

  useEffect(
    () => {
      if (!explainerOpen) {
        return;
      }

      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === "Escape") {
          const shouldRestoreFocus = Boolean(
            tileRef.current?.contains(document.activeElement),
          );

          setExplainerOpen(false);
          if (shouldRestoreFocus) {
            explainerTriggerRef.current?.focus();
          }
        }
      };

      document.addEventListener(
        "keydown",
        handleKeyDown,
      );

      return () => {
        document.removeEventListener(
          "keydown",
          handleKeyDown,
        );
      };
    },
    [explainerOpen],
  );

  return (
    <div
      className={
        cn(
          `
            flex flex-col rounded-sm border bg-surface
            transition-colors duration-200
          `,
          selected ?
            "border-brand bg-brand-soft" :
            `
              border-border
              hover:border-border-strong
            `,
        )
      }
      ref={tileRef}
    >
      <div className="flex items-stretch">
        <label
          className={
            cn(
              `
                flex min-w-0 flex-1 cursor-pointer items-start
                gap-3 py-4 pl-4
                focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand
              `,
              option.explainer ? "pr-2" : "pr-4",
            )
          }
          htmlFor={inputId}
        >
          <input
            checked={selected}
            className="sr-only"
            id={inputId}
            name={name}
            onChange={onSelect}
            type={inputType === "single" ? "radio" : "checkbox"}
            value={option.id}
          />
          <span
            aria-hidden="true"
            className={
              cn(
                `
                  mt-0.5 flex size-5 shrink-0 items-center
                  justify-center border transition-colors duration-200
                `,
                inputType === "single" ? "rounded-full" : "rounded-[3px]",
                selected ?
                  "border-brand bg-brand" :
                  "border-border-strong bg-surface",
              )
            }
          >
            {
              selected && (
                <span
                  className={
                    cn(
                      "size-2 bg-surface",
                      inputType === "single" ? "rounded-full" : "rounded-[1px]",
                    )
                  }
                />
              )
            }
          </span>
          <span className="
            flex min-w-0 flex-1 flex-col gap-2
            sm:flex-row sm:items-start
          "
          >
            <span className="min-w-0 flex-1">
              <span className="block text-sm leading-6 font-medium text-ink">
                {option.label}
              </span>
              {
                metaLabel && (
                  <span className="mt-1 block text-xs leading-5 text-ink-muted">
                    {metaLabel}
                  </span>
                )
              }
            </span>
            {
              priceLabel && (
                <span
                  className={
                    cn(
                      `
                        shrink-0 font-mono text-xs font-semibold
                        sm:ml-auto sm:text-right
                      `,
                      selected ? "text-brand" : "text-ink-secondary",
                    )
                  }
                >
                  {priceLabel}
                </span>
              )
            }
          </span>
        </label>
        {
          option.explainer && (
            <div className="flex items-start p-0.5 pl-0">
              <button
                aria-controls={explainerId}
                aria-describedby={explainerOpen ? explainerId : undefined}
                aria-expanded={explainerOpen}
                aria-label={t("option.explainerLabel", { label: option.label })}
                className="
                  group inline-flex size-11 cursor-pointer items-center
                  justify-center rounded-sm
                  focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand
                "
                onClick={
                  () => {
                    setExplainerOpen(current => !current);
                  }
                }
                ref={explainerTriggerRef}
                type="button"
              >
                <span
                  aria-hidden="true"
                  className={
                    cn(
                      `
                        inline-flex size-6 items-center justify-center rounded-full
                        border transition-colors duration-200
                      `,
                      explainerOpen ?
                        "border-brand bg-brand text-surface" :
                        `
                          border-border bg-surface text-ink-muted
                          group-hover:border-brand group-hover:text-brand
                        `,
                    )
                  }
                >
                  <Info className="size-3.5" strokeWidth={2} />
                </span>
              </button>
            </div>
          )
        }
      </div>
      {
        option.explainer && (
          <div
            className={
              cn(
                `
                  border-t px-4 py-3 text-sm leading-6
                  text-ink-secondary
                `,
                selected ?
                  "border-brand-border/60 bg-surface/60" :
                  "border-border bg-surface-muted/60",
              )
            }
            hidden={!explainerOpen}
            id={explainerId}
            role="note"
          >
            {option.explainer}
          </div>
        )
      }
      {
        showQuantityStepper && onQuantityChange && (
          <div className="
            flex flex-wrap items-center justify-between gap-3
            border-t border-brand-border/60 px-4 py-2.5
          "
          >
            <span className="text-xs font-medium text-ink-secondary">
              {stepperPrompt}
            </span>
            <div
              aria-label={
                t(
                  "option.quantityGroupLabel",
                  { label: option.label },
                )
              }
              className="inline-flex items-center gap-1"
              role="group"
            >
              <button
                aria-label={
                  t(
                    "option.decreaseQuantity",
                    { label: option.label },
                  )
                }
                className="
                  inline-flex size-8 cursor-pointer items-center justify-center
                  rounded-sm border border-border-strong bg-surface text-ink
                  transition-colors
                  hover:border-brand hover:text-brand
                  focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand
                  disabled:cursor-not-allowed disabled:opacity-40
                  disabled:hover:border-border-strong disabled:hover:text-ink
                "
                disabled={quantity <= 1}
                onClick={
                  () => {
                    onQuantityChange(quantity - 1);
                  }
                }
                type="button"
              >
                <Minus aria-hidden="true" className="size-3.5" strokeWidth={2.25} />
              </button>
              <span
                aria-live="polite"
                className="
                  min-w-8 text-center font-mono text-sm font-semibold
                  text-ink
                "
              >
                {quantity}
              </span>
              <button
                aria-label={
                  t(
                    "option.increaseQuantity",
                    { label: option.label },
                  )
                }
                className="
                  inline-flex size-8 cursor-pointer items-center justify-center
                  rounded-sm border border-border-strong bg-surface text-ink
                  transition-colors
                  hover:border-brand hover:text-brand
                  focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand
                  disabled:cursor-not-allowed disabled:opacity-40
                  disabled:hover:border-border-strong disabled:hover:text-ink
                "
                disabled={quantity >= maxQuantity}
                onClick={
                  () => {
                    onQuantityChange(quantity + 1);
                  }
                }
                type="button"
              >
                <Plus aria-hidden="true" className="size-3.5" strokeWidth={2.25} />
              </button>
            </div>
          </div>
        )
      }
    </div>
  );
};

export { OptionTile };
