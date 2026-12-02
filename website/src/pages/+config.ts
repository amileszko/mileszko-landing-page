import vikeReactQuery from "vike-react-query/config";
import vikeReact from "vike-react/config";
import { type Config } from "vike/types";

export default {
  extends: [
    vikeReact,
    vikeReactQuery,
  ],
  passToClient: [
    "locale",
    "ogImage",
    "urlLogical",
  ],
  prerender: true,
  // eslint-disable-next-line unicorn/no-null -- vike-react uses null to disable its injected viewport tag.
  viewport: null,
} satisfies Config;
