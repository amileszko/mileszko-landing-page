import { Button } from "@mileszko-landing-page/ui";
import { cn } from "@mileszko-landing-page/ui/classNames";
import { Trigger } from "@radix-ui/react-navigation-menu";
import { Menu, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { usePageContext } from "vike-react/usePageContext";

const MobileNavigationMenuTrigger = ({
  className,
  ...props
}: React.ComponentProps<typeof Trigger>) => {
  const { locale } = usePageContext();
  const { t } = useTranslation(
    undefined,
    { lng: locale },
  );
  const [isOpen, setIsOpen] = useState(false);
  const observerRef = useRef<MutationObserver | null>(null);
  const setTriggerRef = useCallback(
    (node: HTMLButtonElement | null) => {
      observerRef.current?.disconnect();

      if (!node) {
        return;
      }

      const syncOpenState = () => {
        setIsOpen(node.dataset.state === "open");
      };

      syncOpenState();
      observerRef.current = new MutationObserver(syncOpenState);
      observerRef.current.observe(
        node,
        {
          attributeFilter: ["data-state"],
          attributes: true,
        },
      );
    },
    [],
  );

  useEffect(
    () => () => {
      observerRef.current?.disconnect();
    },
    [],
  );

  const label = isOpen ?
    t("navigation:mobileNavigationMenu.closeButtonTitle") :
    t("navigation:mobileNavigationMenu.openButtonTitle");

  return (
    <Trigger
      className={cn("group", className)}
      onPointerEnter={
        (event) => {
          event.preventDefault();
        }
      }
      onPointerLeave={
        (event) => {
          event.preventDefault();
        }
      }
      onPointerMove={
        (event) => {
          event.preventDefault();
        }
      }
      ref={setTriggerRef}
      {...props}
      asChild
    >
      <Button
        aria-label={label}
        className="
          size-9 shrink-0 rounded-sm border border-border
          bg-surface p-0 text-ink
          hover:border-border-strong hover:bg-surface-muted hover:no-underline
        "
        variant="navigation-link"
      >
        {
          isOpen ?
            <X aria-hidden="true" className="size-4" strokeWidth={1.75} /> :
            <Menu aria-hidden="true" className="size-4" strokeWidth={1.75} />
        }
      </Button>
    </Trigger>
  );
};

export { MobileNavigationMenuTrigger };
