import { cn } from "@mileszko-landing-page/ui/classNames";

interface ActionArrowProps extends React.ComponentProps<"span"> {
  direction?: "back" | "down" | "external" | "forward" | "up"
}

const ActionArrow = ({
  className,
  direction = "forward",
  ...props
}: ActionArrowProps) => {
  const glyph = {
    back: "←",
    down: "↓",
    external: "↗",
    forward: "→",
    up: "↑",
  }[direction];
  const motion = {
    back: "group-hover/btn:-translate-x-0.5",
    down: "group-hover/btn:translate-y-0.5",
    external: `
      group-hover/btn:translate-x-0.5
      group-hover/btn:-translate-y-0.5
    `,
    forward: "group-hover/btn:translate-x-0.5",
    up: "group-hover/btn:-translate-y-0.5",
  }[direction];

  return (
    <span
      aria-hidden="true"
      className={
        cn(
          `
            inline-block transition-transform duration-150 ease-out
            motion-reduce:transform-none
          `,
          motion,
          className,
        )
      }
      {...props}
    >
      {glyph}
    </span>
  );
};

export { ActionArrow, type ActionArrowProps };
