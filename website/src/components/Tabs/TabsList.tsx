import { List } from "@radix-ui/react-tabs";
import { cn } from "@utils/classNameUtils";

const TabsList = ({
  className,
  ...props
}: React.ComponentProps<typeof List>) => (
  <List
    className={
      cn(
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

export { TabsList };
