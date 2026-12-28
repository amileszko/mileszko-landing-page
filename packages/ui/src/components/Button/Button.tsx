import { cn } from "@mileszko-landing-page/ui/classNames";
import { cva, type VariantProps } from "class-variance-authority";
import { createContext, use, useMemo } from "react";

import { Slot } from "../Slot";

interface ButtonContextType {
  isLoading?: boolean
  variant?: "brand-link" |
    "chip-link" |
    "cta-cockpit-link" |
    "cta-cockpit-secondary" |
    "cta-link" |
    "cta-primary" |
    "cta-secondary" |
    "danger" |
    "footer-link" |
    "footer-link-secondary" |
    "navigation-link"
}

const ButtonContext = createContext<ButtonContextType | undefined>(undefined);

const buttonVariants = cva(
  `
    group/btn relative inline-flex cursor-pointer items-center
    justify-center gap-2 rounded-sm transition-colors duration-150
    ease-out outline-none
    focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand focus-visible:outline-solid
    disabled:cursor-not-allowed disabled:opacity-50
    motion-reduce:transition-none
  `,
  {
    compoundVariants: [
      {
        class: "min-h-9 px-3.5 py-1.5 text-center text-xs",
        size: "sm",
        variant: [
          "cta-cockpit-secondary",
          "cta-primary",
          "cta-secondary",
          "danger",
        ],
      },
      {
        class: "min-h-11 px-5 py-2 text-center text-sm",
        size: "md",
        variant: [
          "cta-cockpit-secondary",
          "cta-primary",
          "cta-secondary",
          "danger",
        ],
      },
      {
        class: "min-h-12 px-6 py-2.5 text-center text-sm",
        size: "lg",
        variant: [
          "cta-cockpit-secondary",
          "cta-primary",
          "cta-secondary",
          "danger",
        ],
      },
    ],
    defaultVariants: { size: "md" },
    variants: {
      size: {
        lg: "",
        md: "",
        sm: "",
      },
      variant: {
        "brand-link": "transition-colors",
        "chip-link": `
          border border-brand-border bg-brand-soft px-2.5 py-1
          font-mono text-xs font-semibold text-brand
          hover:border-brand hover:bg-brand/10 hover:text-brand-hover
        `,
        "cta-cockpit-link": `
          font-mono text-xs font-semibold text-brand-bright
          hover:text-surface
        `,
        "cta-cockpit-secondary": `
          border border-cockpit-muted/40 bg-cockpit-card font-semibold text-cockpit-ink
          hover:border-brand-bright hover:bg-cockpit-border/60 hover:text-cockpit-ink
        `,
        "cta-link": `
          font-mono text-xs font-semibold text-brand
          hover:text-brand-hover
        `,
        "cta-primary": `
          border border-brand bg-brand font-semibold text-surface
          hover:border-brand-hover hover:bg-brand-hover hover:shadow-xs
          disabled:hover:border-brand disabled:hover:bg-brand
        `,
        "cta-secondary": `
          border border-border-input bg-surface font-semibold text-ink
          hover:border-ink hover:bg-surface-muted hover:shadow-xs
          disabled:hover:border-border-input disabled:hover:bg-surface
        `,
        "danger": `
          border border-error-200 bg-error-50 font-semibold text-error-700
          hover:border-error-600 hover:bg-error-100
          disabled:hover:border-error-200 disabled:hover:bg-error-50
        `,
        "footer-link": `
          py-2 text-sm text-cockpit-ink transition-colors
          hover:text-brand-bright
        `,
        "footer-link-secondary": `
          text-xs text-cockpit-muted transition-colors
          hover:text-cockpit-ink
        `,
        "navigation-link": `
          py-2 text-sm font-medium text-ink transition-colors
          hover:text-brand
        `,
      },
    },
  },
);

interface ButtonProps
  extends React.ComponentProps<"button">,
  VariantProps<typeof buttonVariants> {
  asChild?: boolean
  disabled?: boolean
  isLoading?: boolean
}

const Button = ({
  asChild = false,
  children,
  className,
  disabled = false,
  isLoading = false,
  size,
  type = "button",
  variant,
  ...props
}: ButtonProps) => {
  const isDisabled = disabled || isLoading;
  const Component = asChild ? Slot : "button";

  const contextValue = useMemo(
    () => ({
      isLoading,
      variant: variant ?? undefined,
    }),
    [
      isLoading,
      variant,
    ],
  );

  return (
    <ButtonContext value={contextValue}>
      <Component
        className={
          cn(
            buttonVariants({
              size,
              variant,
            }),
            className,
          )
        }
        {...(asChild ?
          (isDisabled ? { "aria-disabled": true } : {}) :
          {
            disabled: isDisabled,
            type,
          })}
        {...props}
      >
        {children}
      </Component>
    </ButtonContext>
  );
};

const useButton = () => {
  const context = use(ButtonContext);

  if (!context) {
    throw new Error("useButton must be used within ButtonContext");
  }

  return context;
};

const ButtonLoadingIndicator = () => {
  const { isLoading } = useButton();

  return (
    isLoading && (
      <div
        className={
          `
            mx-auto h-4 w-4 shrink-0 animate-spin
            rounded-full border-2 border-current border-t-transparent
          `
        }
      />
    )
  );
};

export {
  Button,
  ButtonLoadingIndicator,
  type ButtonProps,
  buttonVariants,
  useButton,
};
