import vikeReactQuery from "vike-react-query/config";
import vikeReact from "vike-react/config";
import { type Config } from "vike/types";

export default {
  extends: [
    vikeReact,
    vikeReactQuery,
  ],
  lang: "pl",
  prerender: true,
  queryClientConfig: {
    defaultOptions: {
      mutations: { retry: false },
      queries: {
        refetchOnWindowFocus: false,
        retry: false,
      },
    },
  },
  ssr: false,
  // eslint-disable-next-line unicorn/no-null -- vike-react uses null to disable its injected viewport tag.
  viewport: null,
} satisfies Config;
