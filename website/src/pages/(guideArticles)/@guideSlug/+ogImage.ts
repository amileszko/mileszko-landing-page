import { extractGuideId } from "@components/hooks/useGuideId";
import { type PageContext } from "vike/types";

const GUIDE_OG_IMAGES: Record<string, string> = {
  "aplikacja-po-ai-produkcja": "/og/przewodnik-vibecoding.png",
  "koszt-aplikacji-mvp": "/og/przewodnik-koszt-mvp.png",
  "modernizacja-legacy-dlug": "/og/przewodnik-legacy.png",
  "optymalizacja-kosztow-chmury": "/og/przewodnik-koszty-chmury.png",
  "wdrozenie-ai-rag-rodo": "/og/przewodnik-ai-rag-rodo.png",
  "weryfikacja-wykonawcy-roi-sla": "/og/przewodnik-weryfikacja-sh.png",
  "wybor-wykonawcy-it": "/og/przewodnik-wybor-wykonawcy.png",
};

export default (pageContext: PageContext) =>
  GUIDE_OG_IMAGES[extractGuideId(pageContext.urlPathname)] ??
  "/og/przewodniki.png";
