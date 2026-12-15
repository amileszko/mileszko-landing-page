import { cn } from "@mileszko-landing-page/ui/classNames";
import { CircleCheck } from "lucide-react";

import { Badge } from "./Badge/Badge";

const Status = ({
  children,
  className,
  ...props
}: React.ComponentProps<typeof Badge>) => {
  return (
    <Badge
      className={
        cn(
          "border-success-200 bg-success-50 text-success-700",
          className,
        )
      }
      {...props}
    >
      <CircleCheck
        aria-hidden="true"
        className="size-3.5 shrink-0"
        strokeWidth={2}
      />
      {children}
    </Badge>
  );
};

export { Status };
