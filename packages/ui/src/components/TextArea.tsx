import { cn } from "@mileszko-landing-page/ui/classNames";

const TextArea = ({
  className,
  ...props
}: React.ComponentProps<"textarea">) => {
  return (
    <textarea
      className={
        cn(
          `
            min-h-32 w-full rounded-sm border border-border-input
            bg-surface px-3.5 py-3 text-sm text-ink
            transition-colors duration-200 outline-none
            placeholder:text-ink-muted
            hover:border-ink
            focus-visible:border-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand focus-visible:outline-solid
            disabled:cursor-not-allowed disabled:border-border disabled:bg-surface-muted disabled:text-ink-muted
            aria-[invalid=true]:border-error
          `,
          className,
        )
      }
      {...props}
    />
  );
};

export { TextArea };
