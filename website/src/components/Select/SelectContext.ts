import { createContext, use } from "react";

type SelectSurface = "cockpit" | "default";

const SelectSurfaceContext = createContext<SelectSurface>("default");

const useSelectSurface = (override?: SelectSurface): SelectSurface => {
  const inherited = use(SelectSurfaceContext);

  return override ?? inherited;
};

export {
  type SelectSurface,
  SelectSurfaceContext,
  useSelectSurface,
};
