import { Button } from "@mileszko-landing-page/ui";
import { type JSX } from "react";
import { useTranslation } from "react-i18next";

import { useAuth } from "../authContext";

const LogoutButton = (): JSX.Element => {
  const { logout } = useAuth();
  const { t } = useTranslation();

  return (
    <Button
      onClick={logout}
      size="sm"
      type="button"
      variant="cta-cockpit-link"
    >
      {t("auth:logout")}
    </Button>
  );
};

export { LogoutButton };
