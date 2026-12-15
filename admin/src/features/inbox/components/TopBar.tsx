import { type JSX } from "react";
import { useTranslation } from "react-i18next";

import { LogoutButton } from "../../auth/components/LogoutButton";

const brandMark = "am_";

const TopBar = (): JSX.Element => {
  const { t } = useTranslation();

  return (
    <header
      className="
        flex items-center justify-between gap-4 bg-cockpit
        px-4 py-3 text-cockpit-ink
        md:px-6
      "
      role="banner"
    >
      <div className="flex min-w-0 items-center gap-3">
        <span
          className="
            border-l-[3px] border-brand bg-canvas px-2 py-1
            font-mono text-xs font-semibold text-ink
          "
        >
          {brandMark}
        </span>
        <p className="truncate text-sm font-semibold">
          {t("common:header")}
        </p>
      </div>
      <LogoutButton />
    </header>
  );
};

export { TopBar };
