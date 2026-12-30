import { cn } from "@mileszko-landing-page/ui/classNames";
import { Content, Portal, Viewport } from "@radix-ui/react-select";
import { motion } from "motion/react";

import { type SelectSurface, useSelectSurface } from "./SelectContext";
import { SelectScrollDownButton } from "./SelectScrollDownButton";
import { SelectScrollUpButton } from "./SelectScrollUpButton";

interface SelectContentProps extends React.ComponentProps<typeof Content> {
  surface?: SelectSurface
}

const SelectContent = ({
  children,
  className,
  surface,
  ...props
}: SelectContentProps) => {
  const resolvedSurface = useSelectSurface(surface);
  const isCockpit = resolvedSurface === "cockpit";

  return (
    <Portal>
      <Content
        arrowPadding={0}
        asChild
        className={
          cn(
            `
              relative z-60 max-h-[min(22rem,var(--radix-select-content-available-height))] overflow-hidden rounded-sm
              border text-sm
            `,
            isCockpit ?
              "border-brand-bright/40 bg-cockpit-card text-cockpit-ink shadow-2xl shadow-cockpit/80" :
              "border-border bg-surface text-ink shadow-lg",
            className,
          )
        }
        collisionPadding={12}
        position="popper"
        sideOffset={4}
        {...props}
      >
        <motion.div
          animate={
            {
              opacity: 1,
              scale: 1,
            }
          }
          initial={
            {
              opacity: 0,
              scale: 0.96,
            }
          }
          transition={
            {
              duration: 0.15,
              ease: "easeOut",
            }
          }
        >
          <SelectScrollUpButton surface={resolvedSurface} />
          <Viewport
            className="w-full max-w-[calc(100vw-1.5rem)] min-w-[var(--radix-select-trigger-width)] p-1"
          >
            {children}
          </Viewport>
          <SelectScrollDownButton surface={resolvedSurface} />
        </motion.div>
      </Content>
    </Portal>
  );
};

export { SelectContent, type SelectContentProps };
