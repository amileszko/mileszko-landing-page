import { cn } from "@mileszko-landing-page/ui/classNames";
import { Root } from "@radix-ui/react-navigation-menu";

interface NavigationMenuLinkProps {
  code?: string
  name: string
  path: string
}

const NavigationMenu = ({
  children,
  className,
  ...props
}: React.ComponentProps<typeof Root>) => (
  <Root
    className={
      cn(
        `
          fixed inset-x-0 top-0 z-40 border-b
          border-border bg-canvas/90 backdrop-blur-md
        `,
        className,
      )
    }
    {...props}
  >
    {children}
  </Root>
);

export { NavigationMenu, type NavigationMenuLinkProps };
