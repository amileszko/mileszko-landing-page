import { cn } from "@utils/classNameUtils";

const TextLink = ({
  children,
  className,
  ...props
}: React.ComponentProps<"a">) => (
  <a
    className={
      cn(
        `
          inline cursor-pointer break-words text-brand-600 underline
          decoration-brand-600/40 decoration-1 underline-offset-2 transition-colors duration-200
          hover:text-brand-700 hover:decoration-brand-700
        `,
        className,
      )
    }
    {...props}
  >
    {children}
  </a>
);

export { TextLink };
