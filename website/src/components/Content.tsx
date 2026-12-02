import { cn } from "@utils/classNameUtils";

const Content = ({ children, className }: React.ComponentProps<"div">) => {
  return (
    <div
      className={
        cn(
          "flex flex-col gap-0 py-0",
          className,
        )
      }
    >
      {children}
    </div>
  );
};

export { Content };
