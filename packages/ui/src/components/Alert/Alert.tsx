import { cn } from "@mileszko-landing-page/ui/classNames";
import { cva, type VariantProps } from "class-variance-authority";
import { CircleAlert, CircleCheck, Info, TriangleAlert } from "lucide-react";

import { Button } from "../Button/Button";

const alertVariants = cva(
  `
    flex w-full items-start gap-3 rounded-sm
    border p-4 text-sm
  `,
  {
    variants: {
      variant: {
        error: "border-error-200 bg-error-50 text-error-700",
        info: "border-brand-border bg-brand-soft text-brand",
        success: "border-success-200 bg-success-50 text-success-700",
        warning: "border-warning-200 bg-warning-50 text-warning-700",
      },
    },
  },
);

const alertIcons = {
  error: CircleAlert,
  info: Info,
  success: CircleCheck,
  warning: TriangleAlert,
};

interface AlertProps
  extends React.ComponentProps<"div">,
  VariantProps<typeof alertVariants> {
  closeable?: boolean
  closeLabel?: string
  onClose?: () => void
}

const Alert = ({
  children,
  className,
  closeable = true,
  closeLabel,
  onClose,
  variant,
  ...props
}: AlertProps) => {
  const AlertIcon = variant ? alertIcons[variant] : undefined;

  return (
    <div
      className={
        cn(
          alertVariants({ variant }),
          className,
        )
      }
      role="alert"
      {...props}
    >
      {
        AlertIcon && (
          <AlertIcon
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0"
            strokeWidth={2}
          />
        )
      }
      <div className="w-full">{children}</div>
      {
        closeable && closeLabel && (
          <Button
            className="shrink-0 text-xs"
            onClick={onClose}
            variant="cta-link"
          >
            {closeLabel}
          </Button>
        )
      }
    </div>
  );
};

export { Alert };
