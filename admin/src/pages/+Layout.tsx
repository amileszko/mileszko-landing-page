import { type JSX, type ReactNode } from "react";

const Layout = ({ children }: { children: ReactNode }): JSX.Element => (
  <div className="min-h-dvh bg-canvas text-ink">
    {children}
  </div>
);

export { Layout };
