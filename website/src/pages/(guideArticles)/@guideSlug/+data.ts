import { extractGuideId } from "@components/hooks/useGuideId";
import { type PageContext } from "vike/types";

import { getGuideContent } from "../../../i18n/config";

const data = async (pageContext: PageContext) => {
  const guideId = extractGuideId(pageContext.urlPathname);

  return { content: await getGuideContent(guideId) };
};

type Data = Awaited<ReturnType<typeof data>>;

export { data };
export type { Data };
