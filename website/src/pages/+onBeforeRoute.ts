import { modifyUrl } from "vike/modifyUrl";
import { type Url } from "vike/types";

import { getRouteByPathname } from "../routes";

const locales = [
  "en",
  "pl",
];

const DEFAULT_LOCALE = "pl";

const onBeforeRoute = (pageContext: { urlParsed: Url }) => {
  const { pathname } = pageContext.urlParsed;
  const requestedLocale = locales.find(locale =>
    pathname.startsWith(`/${locale}`));
  const route = getRouteByPathname(pathname);
  const locale = route ?
    requestedLocale ?? DEFAULT_LOCALE :
    DEFAULT_LOCALE;
  const pathnameWithoutLocale = route?.logicalPath ?? pathname;
  const urlWithoutLocale = modifyUrl(
    pageContext.urlParsed.href,
    { pathname: pathnameWithoutLocale },
  );

  return {
    pageContext: {
      locale,
      urlLogical: urlWithoutLocale,
    },
  };
};

export { onBeforeRoute };
