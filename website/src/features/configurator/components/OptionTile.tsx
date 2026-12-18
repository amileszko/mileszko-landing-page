import { cn } from "@mileszko-landing-page/ui/classNames";
import { useId } from "react";

import { type OptionDefinition } from "../index";
import { ExplainerPopover } from "./ExplainerPopover";

interface OptionTileProps {
  inputType: "multi" | "single"
  metaLabel?: string
  name: string
  onSelect: () => void
  option: OptionDefinition
  priceLabel: string
  selected: boolean
}

const OptionTile = ({
  inputType,
  metaLabel,
  name,
  onSelect,
  option,
  priceLabel,
  selected,
}: OptionTileProps) => {
  const inputId = useId();

  return (
    <div
      className={
        cn(
          `
            flex items-stretch rounded-sm border bg-surface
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
    >
      <label
        className="
          flex min-w-0 flex-1 cursor-pointer items-start
          gap-3 p-4
          focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand
        "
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
          <div className="flex items-start p-3 pl-0">
            <ExplainerPopover
              label={option.label}
              text={option.explainer}
            />
          </div>
        )
      }
    </div>
  );
};

export { OptionTile };
