import { cn } from "@mileszko-landing-page/ui/classNames";

const Strong = ({
  children,
  className,
  ...props
}: React.ComponentProps<"strong">) => {
  return (
    <strong
      className={
        cn(
          "font-semibold",
          className,
        )
      }
      {...props}
    >
      {children}
    </strong>
  );
};

export { Strong };
