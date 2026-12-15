import { cn } from "@mileszko-landing-page/ui/classNames";
import { Root, Thumb } from "@radix-ui/react-switch";
import { Check, Lock, Minus } from "lucide-react";
import { useTranslation } from "react-i18next";
import { usePageContext } from "vike-react/usePageContext";

interface SwitchProps extends React.ComponentProps<typeof Root> {
  required?: boolean
}

const Switch = ({
  checked = false,
  className,
  required = false,
  ...props
}: SwitchProps) => {
  const { locale } = usePageContext();
  const { t } = useTranslation(
    undefined,
    { lng: locale },
  );
  const statusLabel = required ?
    t("common:switch.required") :
    (checked ?
      t("common:switch.checked") :
      t("common:switch.unchecked"));
  const statusColor = checked || required ?
    "text-brand" :
    "text-ink-muted";

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <Root
        checked={checked}
        className="
          relative inline-flex h-6 w-11 shrink-0
          cursor-pointer items-center rounded-sm border p-[3px]
          transition-colors duration-150
          focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand
          disabled:cursor-not-allowed disabled:opacity-50
          data-[state=checked]:border-brand data-[state=checked]:bg-brand
          data-[state=checked]:disabled:hover:bg-brand
          data-[state=unchecked]:border-border-input data-[state=unchecked]:bg-surface-muted
          data-[state=unchecked]:hover:bg-canvas-alt
          data-[state=unchecked]:disabled:hover:bg-surface-muted
        "
        {...props}
      >
        <Thumb
          className="
            flex size-[18px] items-center justify-center rounded-xs
            bg-surface shadow-xs transition-transform duration-150
            data-[state=checked]:translate-x-5
            data-[state=unchecked]:translate-x-0
          "
        >
          {
            required ?
              (
                <Lock
                  aria-hidden="true"
                  className="size-2.5 text-brand"
                  strokeWidth={2}
                />
              ) :
              (checked ?
                (
                  <Check
                    aria-hidden="true"
                    className="size-3 text-brand"
                    strokeWidth={2}
                  />
                ) :
                (
                  <Minus
                    aria-hidden="true"
                    className="size-3 text-ink-muted"
                    strokeWidth={2}
                  />
                ))
          }
        </Thumb>
      </Root>
      <span className={
        cn(
          "font-mono text-xs",
          statusColor,
        )
      }
      >
        {statusLabel}
      </span>
    </div>
  );
};

export { Switch, type SwitchProps };
