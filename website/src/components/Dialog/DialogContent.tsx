import { cn } from "@mileszko-landing-page/ui/classNames";
import { Content } from "@radix-ui/react-dialog";
import { motion } from "motion/react";

import { DialogOverlay } from "./DialogOverlay";
import { DialogPortal } from "./DialogPortal";

interface DialogContentProps extends React.ComponentProps<typeof Content> {
  position?: "bottom-sheet" | "center"
}

const DialogContent = ({
  children,
  className,
  position = "center",
  ...props
}: DialogContentProps) => {
  const isBottomSheet = position === "bottom-sheet";

  return (
    <DialogPortal forceMount>
      <DialogOverlay key="dialog-overlay" />
      <motion.div
        animate={
          {
            opacity: 1,
            scale: 1,
          }
        }
        className={
          cn(
            "fixed inset-0 z-50 flex flex-col",
            isBottomSheet ?
              "items-stretch justify-end p-0" :
              `
                items-center justify-center p-4
                md:p-6
              `,
          )
        }
        exit={
          {
            opacity: 0,
            scale: 0.95,

            transition: {
              duration: 0.2,
              ease: "easeIn",
            },
          }
        }
        initial={
          {
            opacity: 0,
            scale: 0.95,
          }
        }
        key="dialog-content"
        transition={
          {
            duration: 0.2,
            ease: "easeOut",
          }
        }
      >
        <Content
          className={
            cn(
              `
                relative flex w-full flex-col gap-6
                overflow-y-auto shadow-xl outline-none
              `,
              isBottomSheet ?
                `
                  max-h-[88dvh] max-w-none rounded-t-sm rounded-b-none border-0
                  border-t border-cockpit-border bg-cockpit p-0 pb-[env(safe-area-inset-bottom)]
                  text-cockpit-ink
                ` :
                `
                  max-w-3xl rounded-sm border border-border bg-surface
                  p-4 text-ink
                  md:p-6
                `,
              className,
            )
          }
          {...props}
        >
          {children}
        </Content>
      </motion.div>
    </DialogPortal>
  );
};

export { DialogContent, type DialogContentProps };
