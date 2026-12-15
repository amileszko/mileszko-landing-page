import { cn } from "@mileszko-landing-page/ui/classNames";

const Input = ({
  className,
  ...props
}: React.ComponentProps<"input">) => {
  return (
    <div className="relative w-full">
      <input
        className={
          cn(
            `
              h-11 w-full rounded-sm border border-border-input
              bg-surface px-3.5 py-2.5 text-sm text-ink
              transition-colors duration-200 outline-none
              placeholder:text-ink-muted
              hover:border-ink
              focus-visible:border-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand focus-visible:outline-solid
              disabled:cursor-not-allowed disabled:border-border disabled:bg-surface-muted disabled:text-ink-muted
              aria-[invalid=true]:border-error
              data-[success=true]:border-success data-[success=true]:bg-brand-soft
            `,
            className,
          )
        }
        {...props}
      />
    </div>
  );
};

export { Input };
