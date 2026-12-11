import { App, Validations } from "aws-cdk-lib";
import { AwsSolutionsChecks } from "cdk-nag";

import { config } from "../config/config";
import {
  createProductionAdminWebsiteAssets,
  createProductionApiAssets,
  createProductionWebsiteAssets,
} from "../lib/assets/production";
import {
  LandingPagePipelineStack,
} from "../lib/pipeline/LandingPagePipelineStack";
import { type StageAssets } from "../lib/types/assets";

const app = new App();
Validations.of(app)
  .addPlugins(new AwsSolutionsChecks(app));
Validations.of(app)
  .acknowledge({
    id: "AwsSolutions-S1",
    reason:
      "All S3 buckets in this app are private, CDK-managed internal or CloudFront-origin buckets with individual stack-level justification; the remaining cross-region CodePipeline replication bucket is generated outside application stacks.",
  });
const production = config.environments.prod;
const assets: StageAssets = {
  adminWebsite: createProductionAdminWebsiteAssets({
    adminApiDomainName: production.adminApiDomainName,
    websiteDomainName: production.websiteDomainName,
  }),
  api: createProductionApiAssets(),
  website: createProductionWebsiteAssets({
    apiDomainName: production.apiDomainName,
    googleTagManagerId: production.googleTagManagerId,
    indexNowKey: production.indexNowKey,
    websiteDomainName: production.websiteDomainName,
  }),
};

new LandingPagePipelineStack(
  app,
  "LandingPagePipeline",
  {
    assets,
    env: {
      account: production.account,
      region: production.region,
    },
    environments: config.environments,
    repository: config.repository,
  },
);

app.synth();
