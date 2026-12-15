import { cn } from "@mileszko-landing-page/ui/classNames";
import { Title } from "@radix-ui/react-dialog";

const DialogTitle = ({
  className,
  ...props
}: React.ComponentProps<typeof Title>) => (
  <Title
    className={
      cn(
        "font-heading text-h4 font-semibold",
        className,
      )
    }
    {...props}
  />
);

export { DialogTitle };
