import { describe, expect, it } from "vitest";

import { createProductionAdminWebsiteAssets } from "./production";

describe(
  "production assets",
  () => {
    it(
      "builds admin deployment sources with the runtime API config",
      () => {
        const admin = createProductionAdminWebsiteAssets({
          adminApiDomainName: "api.admin.mileszko.pl",
          websiteDomainName: "mileszko.pl",
        });

        expect(admin.deploySources)
          .toHaveLength(2);
      },
    );
  },
);
