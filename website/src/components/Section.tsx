import { Slot } from "@mileszko-landing-page/ui";
import { cn } from "@mileszko-landing-page/ui/classNames";
import { cva, type VariantProps } from "class-variance-authority";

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

const sectionDensityVariants = cva(
  "",
  {
    defaultVariants: { density: "default" },
    variants: {
      density: {
        compact: `
          py-8
          md:py-10
        `,
        default: `
          py-10
          md:py-12
        `,
        hero: `
          pt-8 pb-10
          md:pt-10 md:pb-12
        `,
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
  VariantProps<typeof sectionDensityVariants>,
  VariantProps<typeof sectionSurfaceVariants>,
  VariantProps<typeof sectionWidthVariants> {
  asChild?: boolean
  divider?: boolean
  wrapperClassName?: string
}

const Section = ({
  asChild,
  children,
  className,
  density,
  divider = false,
  size,
  surface,
  wrapperClassName,
  ...props
}: SectionProps) => {
  const Component = asChild ? Slot : "section";

  return (
    <div className={
      cn(
        `
          relative flex flex-col overflow-x-clip
          last:border-b-0
        `,
        sectionSurfaceVariants({ surface }),
        sectionDensityVariants({ density }),
        wrapperClassName,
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
      {
        divider && (
          <div
            aria-hidden="true"
            className={
              cn(
                `
                  pointer-events-none absolute inset-x-0 bottom-0 mx-auto
                  w-full px-4
                  sm:px-6
                  lg:px-8
                `,
                size === "prose" ? "max-w-3xl" : "max-w-6xl",
              )
            }
          >
            <div className="border-b border-border" />
          </div>
        )
      }
    </div>
  );
};

export { Section };
