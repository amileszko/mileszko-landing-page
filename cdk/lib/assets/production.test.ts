import { describe, expect, it } from "vitest";

import {
  createAdminWebsiteBuildConfig,
  createDockerBundledSource,
  createProductionAdminWebsiteAssets,
  createProductionWebsiteAssets,
} from "./production";

const adminProps = {
  adminApiDomainName: "api.admin.mileszko.pl",
  websiteDomainName: "mileszko.pl",
};

const websiteProps = {
  apiDomainName: "api.mileszko.pl",
  googleTagManagerId: "GTM-123456",
  indexNowKey: "index-now-key",
  websiteDomainName: "mileszko.pl",
};

describe(
  "production assets",
  () => {
    it(
      "builds the admin deployment source",
      () => {
        const admin = createProductionAdminWebsiteAssets(adminProps);

        expect(typeof admin.deploySource.bind)
          .toBe("function");
      },
    );

    it(
      "wires the admin Docker build arguments",
      () => {
        expect(createAdminWebsiteBuildConfig(adminProps))
          .toEqual({
            buildArgs: {
              ADMIN_API_URL: "https://api.admin.mileszko.pl",
              WEBSITE_ORIGIN: "https://mileszko.pl",
            },
            file: "admin/Dockerfile",
          });
      },
    );

    it(
      "builds the website deployment source",
      () => {
        const website = createProductionWebsiteAssets(websiteProps);

        expect(typeof website.deploySource.bind)
          .toBe("function");
      },
    );

    it(
      "creates a docker asset source without building an image",
      () => {
        const source = createDockerBundledSource({
          file: "admin/Dockerfile",
        });

        expect(typeof source.bind)
          .toBe("function");
      },
    );
  },
);
