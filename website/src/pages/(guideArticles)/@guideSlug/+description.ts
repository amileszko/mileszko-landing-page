import { extractGuideId } from "@components/hooks/useGuideId";
import { type PageContext } from "vike/types";

import i18next from "../../../i18n/config";

export default (pageContext: PageContext) =>
  i18next.t(
    `guideArticles:guideArticles.${extractGuideId(pageContext.urlPathname)}.description`,
    { lng: pageContext.locale },
  );
