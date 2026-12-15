import { cn } from "@mileszko-landing-page/ui/classNames";
import { type VariantProps } from "class-variance-authority";
import { cva } from "class-variance-authority";
import { Check, X } from "lucide-react";

const unorderedListVariants = cva(
  `
    ml-4 flex list-none flex-col gap-2
    md:ml-6
  `,
  {
    variants: {
      variant: {
        primary: "text-base",
        secondary: `
          ml-0 text-sm
          md:ml-0
        `,
      },
    },
  },
);

const unorderedListIconVariants = cva(
  undefined,
  {
    variants: {
      list: {
        arrow: "text-brand",
        bullet: "text-brand",
        checkmark: "text-brand",
        cross: "text-error",
      },
    },
  },
);

const unorderedListItemVariants = cva(
  undefined,
  {
    variants: {
      variant: {
        primary: "text-ink",
        secondary: "text-sm leading-6 text-ink-secondary",
      },
    },
  },
);

interface UnorderedListProps
  extends React.ComponentProps<"ul">,
  VariantProps<typeof unorderedListIconVariants>,
  VariantProps<typeof unorderedListVariants> {
  items: string[]
}

const UnorderedList = ({
  className,
  items,
  list,
  variant,
  ...props
}: UnorderedListProps) => {
  const icon = {
    arrow: "→",
    bullet: "•",
    checkmark: (
      <Check
        aria-hidden="true"
        className="size-4"
        strokeWidth={2}
      />
    ),
    cross: (
      <X
        aria-hidden="true"
        className="size-4"
        strokeWidth={2}
      />
    ),
  }[list ?? "bullet"];

  return (
    <ul
      {...props}
      className={
        cn(
          unorderedListVariants({ variant }),
          className,
        )
      }
    >
      {
        items.map(item => (
          <li
            className="flex items-start gap-2.5"
            key={item}
          >
            <span className={
              cn(
                "mt-1 shrink-0",
                variant === "primary" && "mt-1.5",
                unorderedListIconVariants({ list }),
              )
            }
            >
              {icon}
            </span>
            <p className={
              cn(
                "leading-6",
                unorderedListItemVariants({ variant }),
              )
            }
            >
              {item}
            </p>
          </li>
        ))
      }
    </ul>
  );
};

const OrderedList = ({
  className,
  ...props
}: React.ComponentProps<"ol">) => {
  return (
    <ol
      className={
        cn(
          "flex list-inside list-decimal flex-col gap-2",
          className,
        )
      }
      {...props}
    />
  );
};

export { OrderedList, UnorderedList };
