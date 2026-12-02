import { cn } from "@utils/classNameUtils";

const Callout = ({
  children,
  className,
  ...props
}: React.ComponentProps<"p">) => {
  return (
    <p
      className={
        cn(
          `
            w-full rounded-sm border border-l-[3px] border-brand-border
            border-l-brand bg-brand-soft px-4 py-3 font-medium
            text-ink
            md:px-6 md:py-4
          `,
          className,
        )
      }
      {...props}
    >
      {children}
    </p>
  );
};

export { Callout };
