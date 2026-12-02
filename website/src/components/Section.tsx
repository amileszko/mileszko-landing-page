import { cn } from "@utils/classNameUtils";
import { type VariantProps } from "class-variance-authority";
import { cva } from "class-variance-authority";

import { Slot } from "./Slot";

const sectionSurfaceVariants = cva(
  "relative flex flex-col",
  {
    defaultVariants: { surface: "default" },
    variants: {
      surface: {
        alt: "border-y border-border bg-canvas-alt",
        cockpit: "bg-cockpit text-cockpit-ink",
        default: "bg-transparent",
      },
    },
  },
);

const sectionWidthVariants = cva(
  `
    mx-auto flex w-full flex-col items-start
    gap-8 px-4
    sm:px-6
    lg:px-8
  `,
  {
    defaultVariants: { size: "wide" },
    variants: {
      size: {
        prose: "max-w-3xl",
        wide: "max-w-6xl",
      },
    },
  },
);

interface SectionProps
  extends React.ComponentProps<"section">,
  VariantProps<typeof sectionSurfaceVariants>,
  VariantProps<typeof sectionWidthVariants> {
  asChild?: boolean
}

const Section = ({
  asChild,
  children,
  className,
  size,
  surface,
  ...props
}: SectionProps) => {
  const Component = asChild ? Slot : "section";

  return (
    <div className={
      cn(
        "overflow-hidden",
        sectionSurfaceVariants({ surface }),
      )
    }
    >
      <Component
        className={
          cn(
            sectionWidthVariants({ size }),
            className,
          )
        }
        {...props}
      >
        {children}
      </Component>
    </div>
  );
};

export { Section };
