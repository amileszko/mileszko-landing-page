import { Root } from "@radix-ui/react-switch";
import { cn } from "@utils/classNameUtils";
import { useTranslation } from "react-i18next";
import { usePageContext } from "vike-react/usePageContext";

const Switch = ({
  className,
  ...props
}: React.ComponentProps<typeof Root>) => {
  const { locale } = usePageContext();
  const { t } = useTranslation(
    undefined,
    { lng: locale },
  );

  return (
    <Root
      className={
        cn(
          `
            group peer inline-flex h-6 w-fit
            shrink-0 cursor-pointer items-center justify-center rounded-sm
            border px-2 text-xs font-medium transition-all
            duration-200 ease-in-out
            focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand
            disabled:cursor-not-allowed disabled:opacity-50
            data-[state=checked]:border-brand data-[state=checked]:bg-brand data-[state=checked]:text-surface
            data-[state=checked]:hover:bg-brand-hover
            data-[state=checked]:disabled:hover:bg-brand
            data-[state=unchecked]:border-border-input data-[state=unchecked]:bg-surface-muted data-[state=unchecked]:text-ink-muted
            data-[state=unchecked]:hover:bg-canvas-alt
            data-[state=unchecked]:disabled:hover:bg-surface-muted
          `,
          className,
        )
      }
      {...props}
    >
      <span className="group-data-[state=checked]:hidden">
        {t("common:switch.unchecked")}
      </span>
      <span
        className={
          `
            hidden
            group-data-[state=checked]:block
          `
        }
      >
        {t("common:switch.checked")}
      </span>
    </Root>
  );
};

export { Switch };
