import { cn } from "@mileszko-landing-page/ui/classNames";
import { Root } from "@radix-ui/react-label";

const Label = ({
  className,
  ...props
}: React.ComponentProps<typeof Root>) => {
  return (
    <Root
      className={
        cn(
          `
            text-xs font-semibold text-ink
            peer-disabled:cursor-not-allowed peer-disabled:opacity-70
          `,
          className,
        )
      }
      {...props}
    />
  );
};

export { Label };
