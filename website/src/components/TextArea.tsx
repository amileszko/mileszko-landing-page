import { cn } from "@utils/classNameUtils";

const TextArea = ({
  className,
  ...props
}: React.ComponentProps<"textarea">) => {
  return (
    <textarea
      className={
        cn(
          `
            min-h-36 w-full rounded-sm border border-border-input
            bg-surface p-4 text-sm text-ink transition-all
            duration-200 ease-in-out outline-none
            placeholder:text-ink-muted
            hover:border-brand
            focus:border-brand focus:outline-2 focus:outline-offset-2 focus:outline-brand
            disabled:cursor-not-allowed disabled:border-border disabled:bg-surface-muted disabled:text-ink-muted
            aria-[invalid=true]:border-error
            md:p-6
          `,
          className,
        )
      }
      {...props}
    />
  );
};

export { TextArea };
