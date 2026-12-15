import { cn } from "@mileszko-landing-page/ui/classNames";

const H1 = ({
  children,
  className,
  ...props
}: React.ComponentProps<"h1">) => {
  return (
    <h1
      className={
        cn(
          `
            font-heading text-h2 font-bold tracking-[-0.032em] text-ink
            md:text-h1
          `,
          className,
        )
      }
      {...props}
    >
      {children}
    </h1>
  );
};

const H2 = ({
  children,
  className,
  ...props
}: React.ComponentProps<"h2">) => {
  return (
    <h2
      className={
        cn(
          `
            font-heading text-h3 font-bold tracking-[-0.025em] text-ink
            md:text-h2
          `,
          className,
        )
      }
      {...props}
    >
      {children}
    </h2>
  );
};

const H3 = ({
  children,
  className,
  ...props
}: React.ComponentProps<"h3">) => {
  return (
    <h3
      className={
        cn(
          "font-heading text-h3 font-semibold tracking-[-0.015em] text-ink",
          className,
        )
      }
      {...props}
    >
      {children}
    </h3>
  );
};

const H4 = ({
  children,
  className,
  ...props
}: React.ComponentProps<"h4">) => {
  return (
    <h4
      className={
        cn(
          "font-heading text-h4 font-semibold tracking-[-0.01em] text-ink",
          className,
        )
      }
      {...props}
    >
      {children}
    </h4>
  );
};

const MonoLabel = ({
  children,
  className,
  ...props
}: React.ComponentProps<"span">) => {
  return (
    <span
      className={
        cn(
          `
            font-mono text-xs font-medium tracking-wider text-ink-muted
            uppercase
          `,
          className,
        )
      }
      {...props}
    >
      {children}
    </span>
  );
};

const Kicker = ({
  children,
  className,
  ...props
}: React.ComponentProps<"span">) => {
  return (
    <span
      className={
        cn(
          `
            font-mono text-xs font-semibold tracking-wider text-brand
            uppercase
          `,
          className,
        )
      }
      {...props}
    >
      {children}
    </span>
  );
};

export { H1, H2, H3, H4, Kicker, MonoLabel };
