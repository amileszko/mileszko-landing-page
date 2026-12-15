import { cn } from "@mileszko-landing-page/ui/classNames";
import { List } from "@radix-ui/react-navigation-menu";

const NavigationMenuList = ({
  children,
  className,
  ...props
}: React.ComponentProps<typeof List>) => (
  <List
    className={
      cn(
        `
          mx-auto flex h-16 w-full max-w-6xl
          list-none items-center justify-between gap-6 px-4
          sm:px-6
          lg:px-8
        `,
        className,
      )
    }
    {...props}
  >
    {children}
  </List>
);

export { NavigationMenuList };
