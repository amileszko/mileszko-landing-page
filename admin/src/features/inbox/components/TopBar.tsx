import { type JSX } from "react";
import { useTranslation } from "react-i18next";

import { LogoutButton } from "../../auth/components/LogoutButton";

const brandMark = "am_";

const TopBar = (): JSX.Element => {
  const { t } = useTranslation();

  return (
    <header
      className="
        sticky top-0 z-30 flex shrink-0
        items-center justify-between gap-4 border-b border-cockpit-border
        bg-cockpit px-4 py-3 text-cockpit-ink shadow-xs
        md:px-6
      "
      role="banner"
    >
      <div className="flex min-w-0 items-center gap-3">
        <span
          className="
            rounded-sm border-l-[3px] border-brand-bright bg-cockpit-card px-2
            py-1 font-mono text-xs font-semibold tracking-wider
            text-cockpit-ink
          "
        >
          {brandMark}
        </span>
        <p className="truncate font-heading text-sm font-semibold">
          {t("common:header")}
        </p>
      </div>
      <LogoutButton />
    </header>
  );
};

export { TopBar };
