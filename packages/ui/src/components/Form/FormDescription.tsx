import { cn } from "@mileszko-landing-page/ui/classNames";

import { useFormField } from "./hooks/useFormField";

const FormDescription = ({
  className,
  ...props
}: React.ComponentProps<"p">) => {
  const { formDescriptionId } = useFormField();

  return (
    <p
      className={
        cn(
          "text-xs text-ink-muted",
          className,
        )
      }
      id={formDescriptionId}
      {...props}
    />
  );
};

export { FormDescription };
