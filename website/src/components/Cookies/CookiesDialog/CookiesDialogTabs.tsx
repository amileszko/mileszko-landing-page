import { cn } from "@mileszko-landing-page/ui/classNames";

import { TabsContent } from "../../Tabs/TabsContent";

const CookiesDialogTabsContent = ({
  className,
  ...props
}: React.ComponentProps<typeof TabsContent>) => (
  <TabsContent
    className={
      cn(
        "min-h-0 flex-1 overflow-y-auto",
        className,
      )
    }
    {...props}
  />
);

export { CookiesDialogTabsContent };
