import { cn } from "@utils/classNameUtils";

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
              w-full rounded-sm border border-border-input bg-surface
              p-4 text-sm text-ink transition-all duration-200
              ease-in-out outline-none
              placeholder:text-ink-muted
              hover:border-brand
              focus:border-brand focus:outline-2 focus:outline-offset-2 focus:outline-brand
              disabled:cursor-not-allowed disabled:border-border disabled:bg-surface-muted disabled:text-ink-muted
              data-[invalid=true]:border-error
              data-[success=true]:border-success data-[success=true]:bg-brand-soft
              md:p-6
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
