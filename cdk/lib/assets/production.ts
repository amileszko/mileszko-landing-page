import { DockerImage } from "aws-cdk-lib";
import { AssetCode } from "aws-cdk-lib/aws-lambda";
import { type ISource, Source } from "aws-cdk-lib/aws-s3-deployment";
import fs from "node:fs";
import path from "node:path";
import { type OpenAPIObject } from "openapi3-ts/oas30";

import {
  NODE_DOCKER_IMAGE,
  PNPM_VERSION,
  RUNTIME_DOCKER_IMAGE,
} from "../constants/build";
import {
  type AdminWebsiteAssets,
  type ApiAssets,
  type WebsiteAssets,
} from "../types/assets";

const createApiDockerImage = () => DockerImage.fromBuild(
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

const readApiDefinition = (dockerImage: DockerImage): OpenAPIObject => {
  const file = path.join(
    dockerImage.cp("/output/api.json"),
    "api.json",
  );

  return JSON.parse(
    fs.readFileSync(
      file,
      "utf8",
    ),
  ) as OpenAPIObject;
};

const createProductionApiAssets = (): ApiAssets => {
  const dockerImage = createApiDockerImage();

  return {
    apiDefinition: readApiDefinition(dockerImage),
    codes: {
      adminInboxHandler: new AssetCode(
        dockerImage.cp("/output/adminInboxHandler/."),
      ),
      contactMessageDeliveredEmailHandler: new AssetCode(
        dockerImage.cp("/output/contactMessageDeliveredEmailHandler/."),
      ),
      contactMessageHandler: new AssetCode(
        dockerImage.cp("/output/contactMessageHandler/."),
      ),
      contactMessageNotificationEmailHandler: new AssetCode(
        dockerImage.cp("/output/contactMessageNotificationEmailHandler/."),
      ),
      inboundEmailProcessor: new AssetCode(
        dockerImage.cp("/output/inboundEmailProcessor/."),
      ),
    },
  };
};

// fromBuild starts Docker immediately, so the image is created when the
// source is bound. Constructing the source stays free of a build.
const createDockerBundledSource = ({
  buildArgs = {},
  file,
}: {
  buildArgs?: Record<string, string>
  file: string
}): ISource => ({
  bind: (scope, context) => Source.asset(
    "../",
    {
      bundling: {
        command: [
          "sh",
          "-c",
          "cp -r /output/* /asset-output",
        ],
        image: DockerImage.fromBuild(
          "../",
          {
            buildArgs: {
              NODE_IMAGE: NODE_DOCKER_IMAGE,
              PNPM_VERSION,
              RUNTIME_IMAGE: RUNTIME_DOCKER_IMAGE,
              ...buildArgs,
            },
            file,
          },
        ),
      },
    },
  )
    .bind(
      scope,
      context,
    ),
});

const createProductionWebsiteAssets = (props: {
  apiDomainName: string
  googleTagManagerId: string
  indexNowKey: string
  websiteDomainName: string
}): WebsiteAssets => ({
  deploySource: createDockerBundledSource({
    buildArgs: {
      API_URL: `https://${props.apiDomainName}`,
      GOOGLE_TAG_MANAGER_ID: props.googleTagManagerId,
      HOST_NAME: `https://${props.websiteDomainName}`,
      INDEXNOW_KEY: props.indexNowKey,
    },
    file: "website/Dockerfile",
  }),
});

const createAdminWebsiteBuildConfig = (props: {
  adminApiDomainName: string
  websiteDomainName: string
}) => ({
  buildArgs: {
    ADMIN_API_URL: `https://${props.adminApiDomainName}`,
    WEBSITE_ORIGIN: `https://${props.websiteDomainName}`,
  },
  file: "admin/Dockerfile",
});

const createProductionAdminWebsiteAssets = (props: {
  adminApiDomainName: string
  websiteDomainName: string
}): AdminWebsiteAssets => ({
  deploySource: createDockerBundledSource(createAdminWebsiteBuildConfig(props)),
});

export {
  createAdminWebsiteBuildConfig,
  createDockerBundledSource,
  createProductionAdminWebsiteAssets,
  createProductionApiAssets,
  createProductionWebsiteAssets,
};
