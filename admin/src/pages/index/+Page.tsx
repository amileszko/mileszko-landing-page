import { type JSX } from "react";

import { AuthProvider } from "../../features/auth/AuthProvider";
import { AuthGate } from "../../features/auth/components/AuthGate";
import { InboxShell } from "../../features/inbox/components/InboxShell";

const Page = (): JSX.Element => (
  <AuthProvider>
    <AuthGate>
      <InboxShell />
    </AuthGate>
  </AuthProvider>
);

export { Page };
