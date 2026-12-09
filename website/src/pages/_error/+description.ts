import { type PageContext } from "vike/types";

import i18next from "../../i18n/config";

export default (pageContext: PageContext) =>
  i18next.t(
    `error:${pageContext.is404 ? "404" : "500"}.description`,
    { lng: pageContext.locale },
  );
