import {
  type SelectProps as RadixSelectProps,
  Root,
} from "@radix-ui/react-select";
import { type JSX, useCallback, useEffect, useState } from "react";

import { type SelectSurface, SelectSurfaceContext } from "./SelectContext";

interface SelectProps extends RadixSelectProps {
  surface?: SelectSurface
}

const Select = ({
  children,
  onOpenChange,
  open: controlledOpen,
  surface = "default",
  ...props
}: SelectProps): JSX.Element => {
  const [
    uncontrolledOpen,
    setUncontrolledOpen,
  ] = useState(false);
  const isOpen = controlledOpen ?? uncontrolledOpen;

  useEffect(
    () => {
      if (!isOpen) {
        return;
      }

      const appRoot = document.querySelector("#root");

      if (!appRoot || appRoot.hasAttribute("inert")) {
        return;
      }

      appRoot.toggleAttribute("inert", true);

      return () => {
        appRoot.toggleAttribute("inert", false);
      };
    },
    [isOpen],
  );

  const handleOpenChange = useCallback(
    (nextOpen: boolean) => {
      setUncontrolledOpen(nextOpen);
      onOpenChange?.(nextOpen);
    },
    [onOpenChange],
  );

  return (
    <SelectSurfaceContext value={surface}>
      <Root
        onOpenChange={handleOpenChange}
        open={isOpen}
        {...props}
      >
        {children}
      </Root>
    </SelectSurfaceContext>
  );
};

export { Select, type SelectProps };
