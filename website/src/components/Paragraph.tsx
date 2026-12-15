import { cn } from "@mileszko-landing-page/ui/classNames";

const PrimaryParagraph = ({
  children,
  className,
  ...props
}: React.ComponentProps<"p">) => {
  return (
    <p
      className={
        cn(
          "text-base text-ink",
          className,
        )
      }
      {...props}
    >
      {children}
    </p>
  );
};

const SecondaryParagraph = ({
  children,
  className,
  ...props
}: React.ComponentProps<"p">) => {
  return (
    <p
      className={
        cn(
          "text-sm text-ink-secondary",
          className,
        )
      }
      {...props}
    >
      {children}
    </p>
  );
};

export { PrimaryParagraph, SecondaryParagraph };
