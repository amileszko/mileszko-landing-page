import { App, DockerImage, Stack } from "aws-cdk-lib";
import { Source } from "aws-cdk-lib/aws-s3-deployment";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  afterEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import {
  NODE_DOCKER_IMAGE,
  PNPM_VERSION,
  RUNTIME_DOCKER_IMAGE,
} from "../constants/build";
import {
  createAdminWebsiteBuildConfig,
  createDockerBundledSource,
  createProductionAdminWebsiteAssets,
  createProductionApiAssets,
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
    afterEach(() => {
      vi.restoreAllMocks();
    });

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

    it(
      "builds the Docker image and delegates Source.asset when the source binds",
      () => {
        const fakeImage = { image: "mock-image" } as unknown as DockerImage;
        const fakeBoundConfig = {
          bucket: {},
          zipObjectKey: "bundle.zip",
        };
        const bindSpy = vi.fn()
          .mockReturnValue(fakeBoundConfig);
        const fromBuildSpy = vi.spyOn(
          DockerImage,
          "fromBuild",
        )
          .mockReturnValue(fakeImage);
        const assetSpy = vi.spyOn(
          Source,
          "asset",
        )
          .mockReturnValue({ bind: bindSpy });

        const scope = new Stack(
          new App(),
          "TestStack",
        );
        const context = { handlerRole: {} } as Parameters<ReturnType<typeof createDockerBundledSource>["bind"]>[1];
        const source = createDockerBundledSource({
          buildArgs: { CUSTOM_ARG: "value" },
          file: "website/Dockerfile",
        });
        const bound = source.bind(
          scope,
          context,
        );

        expect(fromBuildSpy)
          .toHaveBeenCalledWith(
            "../",
            {
              buildArgs: {
                CUSTOM_ARG: "value",
                NODE_IMAGE: NODE_DOCKER_IMAGE,
                PNPM_VERSION,
                RUNTIME_IMAGE: RUNTIME_DOCKER_IMAGE,
              },
              file: "website/Dockerfile",
            },
          );
        expect(assetSpy)
          .toHaveBeenCalledWith(
            "../",
            {
              bundling: {
                command: [
                  "sh",
                  "-c",
                  "cp -r /output/* /asset-output",
                ],
                image: fakeImage,
              },
            },
          );
        expect(bindSpy)
          .toHaveBeenCalledWith(
            scope,
            context,
          );
        expect(bound)
          .toBe(fakeBoundConfig);
      },
    );

    it(
      "reads api.json and extracts all five Lambda asset codes",
      () => {
        const tempDirectory = fs.mkdtempSync(
          path.join(
            os.tmpdir(),
            "cdk-prod-assets-",
          ),
        );

        try {
          fs.writeFileSync(
            path.join(
              tempDirectory,
              "api.json",
            ),
            JSON.stringify({
              info: {
                title: "Test API",
                version: "1.0.0",
              },
              openapi: "3.0.0",
              paths: {},
            }),
          );

          const cpSpy = vi.fn((sourcePath: string) =>
            sourcePath === "/output/api.json" ? tempDirectory : tempDirectory);
          const fakeImage = { cp: cpSpy } as unknown as DockerImage;
          const fromBuildSpy = vi.spyOn(
            DockerImage,
            "fromBuild",
          )
            .mockReturnValue(fakeImage);

          const assets = createProductionApiAssets();

          expect(fromBuildSpy)
            .toHaveBeenCalledWith(
              "../",
              {
                buildArgs: {
                  NODE_IMAGE: NODE_DOCKER_IMAGE,
                  PNPM_VERSION,
                  RUNTIME_IMAGE: RUNTIME_DOCKER_IMAGE,
                },
                file: "api/Dockerfile",
              },
            );
          expect(assets.apiDefinition.info.title)
            .toBe("Test API");
          expect(
            Object.keys(assets.codes)
              .sort((left, right) => left.localeCompare(right)),
          )
            .toEqual([
              "adminInboxHandler",
              "contactMessageDeliveredEmailHandler",
              "contactMessageHandler",
              "contactMessageNotificationEmailHandler",
              "inboundEmailProcessor",
            ]);
        }
        finally {
          fs.rmSync(
            tempDirectory,
            {
              force: true,
              recursive: true,
            },
          );
        }
      },
    );
  },
);
