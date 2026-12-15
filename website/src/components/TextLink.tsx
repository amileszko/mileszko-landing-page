import { cn } from "@mileszko-landing-page/ui/classNames";

interface TextLinkProps extends React.ComponentProps<"a"> {
  tone?: "cockpit" | "default"
}

const TextLink = ({
  children,
  className,
  tone = "default",
  ...props
}: TextLinkProps) => (
  <a
    className={
      cn(
        `
          inline cursor-pointer rounded-xs break-words underline
          decoration-1 underline-offset-3 transition-colors duration-150 outline-none
          focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand
        `,
        tone === "cockpit" ?
          `
            text-brand-bright decoration-brand-bright/40
            hover:text-brand-bright hover:decoration-brand-bright
          ` :
          `
            text-brand decoration-brand/40
            hover:text-brand-hover hover:decoration-brand-hover
          `,
        className,
      )
    }
    {...props}
  >
    {children}
  </a>
);

export { TextLink, type TextLinkProps };
