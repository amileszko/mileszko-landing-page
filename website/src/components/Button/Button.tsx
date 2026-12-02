import { cn } from "@utils/classNameUtils";
import { cva, type VariantProps } from "class-variance-authority";
import { createContext, use, useMemo } from "react";

import { Slot } from "../Slot";

interface ButtonContextType {
  isLoading?: boolean
  variant?: "cta-link" |
    "cta-primary" |
    "cta-primary-with-description" |
    "cta-secondary" |
    "cta-secondary-with-description" |
    "footer-link" |
    "footer-link-secondary" |
    "navigation-link"
}

const ButtonContext = createContext<ButtonContextType | undefined>(undefined);

const buttonVariants = cva(
  `
    relative flex cursor-pointer items-center justify-center
    gap-2 rounded-sm text-sm transition-all duration-200
    ease-in-out outline-none
    focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand
    disabled:cursor-not-allowed disabled:opacity-50
  `,
  {
    variants: {
      variant: {
        "cta-link": `
          text-brand
          after:absolute after:bottom-0 after:left-0 after:h-px after:w-full
          after:bg-transparent after:transition-colors after:duration-200 after:ease-in-out
          hover:text-brand-hover
          hover:after:bg-brand-hover
          disabled:hover:text-brand
          disabled:hover:after:bg-transparent
        `,
        "cta-primary": `
          rounded-sm border border-brand bg-brand px-5
          py-3 font-semibold text-surface shadow-[0_4px_14px_rgba(15,118,110,0.22)]
          hover:border-brand-hover hover:bg-brand-hover
          disabled:hover:border-brand disabled:hover:bg-brand
          md:max-w-[356px]
        `,
        "cta-primary-with-description": `
          flex-row justify-start gap-1 rounded-sm border
          border-brand bg-brand px-4 py-2 text-left
          font-semibold text-surface
          hover:border-brand-hover hover:bg-brand-hover
          disabled:hover:border-brand disabled:hover:bg-brand
          md:max-w-[356px]
        `,
        "cta-secondary": `
          rounded-sm border border-border-input bg-surface px-5
          py-3 font-semibold text-ink
          hover:border-ink
          disabled:hover:border-border-input
          md:max-w-[356px]
        `,
        "cta-secondary-with-description": `
          flex-row justify-start gap-1 rounded-sm border
          border-border-input bg-surface px-4 py-2 text-left
          font-semibold text-ink
          hover:border-ink
          disabled:hover:border-border-input
          md:max-w-[356px]
        `,
        "footer-link": `
          py-2 text-cockpit-ink
          after:absolute after:bottom-2 after:left-0 after:h-px after:w-full
          after:bg-transparent after:transition-colors after:duration-200 after:ease-in-out
          hover:after:bg-cockpit-ink
          disabled:hover:after:bg-transparent
        `,
        "footer-link-secondary": `
          text-xs text-cockpit-muted
          after:absolute after:bottom-0 after:left-0 after:h-px after:w-full
          after:bg-transparent after:transition-colors after:duration-200 after:ease-in-out
          hover:after:bg-cockpit-muted
          disabled:hover:after:bg-transparent
        `,
        "navigation-link": `
          py-2 font-medium
          after:absolute after:right-0 after:bottom-2 after:left-0 after:h-px
          after:bg-transparent after:transition-colors after:duration-200 after:ease-in-out
          hover:after:bg-current
          disabled:hover:after:bg-transparent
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
            buttonVariants({ variant }),
            className,
          )
        }
        disabled={isDisabled}
        type={type}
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

interface CtaButtonLabelWithDescriptionProps extends React.ComponentProps<"div"> {
  description?: string
  label: string
}

const CtaButtonLabelWithDescription = ({
  className,
  description,
  label,
  ...props
}: CtaButtonLabelWithDescriptionProps) => {
  return (
    <div
      className={
        cn(
          `
            flex w-full flex-col items-start gap-1
            text-left
          `,
          className,
        )
      }
      {...props}
    >
      <span>{label}</span>
      {
        description && (
          <span
            className="text-xs leading-tight font-normal"
          >
            {description}
          </span>
        )
      }
    </div>
  );
};

export {
  Button,
  ButtonLoadingIndicator,
  type ButtonProps,
  buttonVariants,
  CtaButtonLabelWithDescription,
  useButton,
};
