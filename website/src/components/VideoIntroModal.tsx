import { Button } from "@mileszko-landing-page/ui";
import { Close } from "@radix-ui/react-dialog";
import { Play, X } from "lucide-react";
import { useState } from "react";

import { Dialog } from "./Dialog/Dialog";
import { DialogContent } from "./Dialog/DialogContent";
import { DialogDescription } from "./Dialog/DialogDescription";
import { DialogTitle } from "./Dialog/DialogTitle";
import { DialogTrigger } from "./Dialog/DialogTrigger";
import { VideoTeaser } from "./VideoTeaser";

interface VideoIntroModalProps {
  className?: string
  closeLabel: string
  description?: string
  size?: "lg" | "md" | "sm"
  title: string
  triggerLabel: string
  variant?: "cta-cockpit-secondary" | "cta-secondary"
}

const VideoIntroModal = ({
  className,
  closeLabel,
  description,
  size = "sm",
  title,
  triggerLabel,
  variant = "cta-cockpit-secondary",
}: VideoIntroModalProps) => {
  const [open, setOpen] = useState(false);

  return (
    <Dialog
      onOpenChange={setOpen}
      open={open}
    >
      <DialogTrigger asChild>
        <Button
          className={className}
          size={size}
          type="button"
          variant={variant}
        >
          <Play aria-hidden="true" className="size-3.5" strokeWidth={2} />
          {triggerLabel}
        </Button>
      </DialogTrigger>
      {
        open && (
          <DialogContent className="
            max-w-4xl gap-0 overflow-hidden p-0
            md:p-0
          "
          >
            <div className="
              flex items-center justify-between gap-4 border-b
              border-border px-4 py-3
            "
            >
              <DialogTitle>{title}</DialogTitle>
              <Close asChild>
                <button
                  aria-label={closeLabel}
                  className="
                    inline-flex size-8 cursor-pointer items-center justify-center
                    rounded-sm text-ink-muted transition-colors
                    hover:text-ink
                    focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand
                  "
                  type="button"
                >
                  <X aria-hidden="true" className="size-4" strokeWidth={2} />
                </button>
              </Close>
            </div>
            {
              description && (
                <DialogDescription className="sr-only">
                  {description}
                </DialogDescription>
              )
            }
            <VideoTeaser autoPlay className="aspect-video bg-cockpit" />
          </DialogContent>
        )
      }
    </Dialog>
  );
};

export { VideoIntroModal, type VideoIntroModalProps };
