import { cn } from "@mileszko-landing-page/ui/classNames";
import { Content } from "@radix-ui/react-tabs";

const TabsContent = ({
  children,
  className,
  value,
  ...props
}: React.ComponentProps<typeof Content>) => {
  return (
    <Content
      className={
        cn(
          "outline-none",
          className,
        )
      }
      value={value}
      {...props}
    >
      {children}
    </Content>
  );
};

export { TabsContent };
