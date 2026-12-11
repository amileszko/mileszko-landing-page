import { App } from "aws-cdk-lib";
import { type ICertificate } from "aws-cdk-lib/aws-certificatemanager";
import { Code } from "aws-cdk-lib/aws-lambda";
import { type IHostedZone } from "aws-cdk-lib/aws-route53";
import { Source } from "aws-cdk-lib/aws-s3-deployment";
import { type OpenAPIObject } from "openapi3-ts/oas30";

import { config } from "../../config/config";
import { AdminWebsiteStack } from "../stacks/AdminWebsiteStack";
import { ApiStack } from "../stacks/ApiStack";
import { PublicInfrastructureStack } from "../stacks/PublicInfrastructureStack";
import { WebsiteEdgeStack } from "../stacks/WebsiteEdgeStack";
import { WebsiteStack } from "../stacks/WebsiteStack";
import { type StageAssets } from "../types/assets";

const env = {
  account: config.environments.prod.account,
  region: config.environments.prod.region,
};

const createTestApp = () =>
  new App({
    context: { "aws:cdk:bundling-stacks": [] },
  });

const createPublicInfrastructure = (app: App): PublicInfrastructureStack =>
  new PublicInfrastructureStack(
    app,
    "PublicInfrastructure",
    {
      businessMailDomainName: config.environments.prod.businessMailDomainName,
      customMailFromSubdomain: config.environments.prod.customMailFromSubdomain,
      env,
      rootDomainName: config.environments.prod.rootDomainName,
    },
  );

const createWebsiteEdge = (
  app: App,
  hostedZone: IHostedZone,
): WebsiteEdgeStack =>
  new WebsiteEdgeStack(
    app,
    "WebsiteEdge",
    {
      adminWebsiteDomainName: config.environments.prod.adminWebsiteDomainName,
      crossRegionReferences: true,
      env: {
        account: env.account,
        region: "us-east-1",
      },
      hostedZone,
      websiteDomainName: config.environments.prod.websiteDomainName,
    },
  );

const inlineHandlerCode = Code.fromInline(
  "exports.handler = async () => undefined;",
);

const testApiDefinition: OpenAPIObject = {
  info: {
    title: "Test Contact API",
    version: "1.0.0",
  },
  openapi: "3.0.1",
  paths: {
    "/contact/messages": {
      options: {
        responses: {
          204: { description: "CORS preflight" },
        },
      },
      post: {
        responses: {
          200: { description: "Delivered" },
        },
      },
    },
  },
};

const createTestAssets = (): StageAssets => ({
  adminWebsite: {
    deploySources: [
      Source.data(
        "index.html",
        "<html><body>admin</body></html>",
      ),
    ],
  },
  api: {
    apiDefinition: testApiDefinition,
    codes: {
      adminInboxHandler: inlineHandlerCode,
      contactMessageDeliveredEmailHandler: inlineHandlerCode,
      contactMessageHandler: inlineHandlerCode,
      contactMessageNotificationEmailHandler: inlineHandlerCode,
      inboundEmailProcessor: inlineHandlerCode,
    },
  },
  website: {
    deploySource: Source.data(
      "index.html",
      "<html><body>website</body></html>",
    ),
  },
});

const createApiStack = (
  app: App,
  hostedZone: IHostedZone,
): ApiStack => {
  const environment = config.environments.prod;

  return new ApiStack(
    app,
    "Api",
    {
      adminApiDomainName: environment.adminApiDomainName,
      adminInboxReplyEmail: environment.adminInboxReplyEmail,
      adminReceiptRuleSetName: environment.adminReceiptRuleSetName,
      adminUserPoolDomainPrefix: environment.adminUserPoolDomainPrefix,
      adminUserPoolName: environment.adminUserPoolName,
      adminWebsiteDomainName: environment.adminWebsiteDomainName,
      apiDomainName: environment.apiDomainName,
      apiStageName: environment.apiStageName,
      assets: createTestAssets().api,
      businessMailboxes: environment.businessMailboxes,
      businessMailDomainName: environment.businessMailDomainName,
      contactEmail: environment.contactEmail,
      contactName: environment.contactName,
      env,
      hostedZone,
      notificationRecipientEmail: environment.notificationRecipientEmail,
      notificationSenderEmail: environment.notificationSenderEmail,
      notificationSenderName: environment.notificationSenderName,
      websiteDomainName: environment.websiteDomainName,
    },
  );
};

const createWebsiteStack = (
  app: App,
  certificate: ICertificate,
  hostedZone: IHostedZone,
): WebsiteStack => {
  const environment = config.environments.prod;

  return new WebsiteStack(
    app,
    "Website",
    {
      apiDomainName: environment.apiDomainName,
      assets: createTestAssets().website,
      certificate,
      crossRegionReferences: true,
      env,
      googleTagManagerId: environment.googleTagManagerId,
      hostedZone,
      indexNowKey: environment.indexNowKey,
      websiteDomainName: environment.websiteDomainName,
    },
  );
};

const createAdminWebsiteStack = (
  app: App,
  certificate: ICertificate,
  hostedZone: IHostedZone,
): AdminWebsiteStack => {
  const environment = config.environments.prod;

  return new AdminWebsiteStack(
    app,
    "AdminWebsite",
    {
      adminApiDomainName: environment.adminApiDomainName,
      adminWebsiteDomainName: environment.adminWebsiteDomainName,
      assets: createTestAssets().adminWebsite,
      certificate,
      crossRegionReferences: true,
      env,
      hostedZone,
      websiteDomainName: environment.websiteDomainName,
    },
  );
};

export {
  config,
  createAdminWebsiteStack,
  createApiStack,
  createPublicInfrastructure,
  createTestApp,
  createTestAssets,
  createWebsiteEdge,
  createWebsiteStack,
  env,
};
