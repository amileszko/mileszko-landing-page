import { cn } from "@mileszko-landing-page/ui/classNames";
import { List } from "@radix-ui/react-tabs";

interface TabsListProps extends React.ComponentProps<typeof List> {
  variant?: TabsListVariant
}

type TabsListVariant = "pills" | "underline";

const TabsList = ({
  className,
  variant = "underline",
  ...props
}: TabsListProps) => (
  <List
    className={
      cn(
        variant === "pills" ?
          `
            flex w-full flex-wrap items-stretch gap-2
            overflow-visible
          ` :
          `
            flex w-full items-center gap-6 overflow-x-auto
            border-b border-border
          `,
        className,
      )
    }
    {...props}
  />
);

export { TabsList, type TabsListProps, type TabsListVariant };
