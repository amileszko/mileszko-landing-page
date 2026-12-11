import { Validations } from "aws-cdk-lib";
import { AwsSolutionsChecks } from "cdk-nag";
import { describe, expect, it } from "vitest";

import { LandingPagePipelineStack } from "../pipeline/LandingPagePipelineStack";
import { LandingPageStage } from "../stages/LandingPageStage";
import {
  config,
  createTestApp,
  createTestAssets,
  env,
} from "../testing/stackFixtures";

const stageProps = () => {
  const environment = config.environments.prod;

  return {
    adminApiDomainName: environment.adminApiDomainName,
    adminInboxReplyEmail: environment.adminInboxReplyEmail,
    adminReceiptRuleSetName: environment.adminReceiptRuleSetName,
    adminUserPoolDomainPrefix: environment.adminUserPoolDomainPrefix,
    adminUserPoolName: environment.adminUserPoolName,
    adminWebsiteDomainName: environment.adminWebsiteDomainName,
    apiDomainName: environment.apiDomainName,
    apiStageName: environment.apiStageName,
    assets: createTestAssets(),
    businessMailboxes: environment.businessMailboxes,
    businessMailDomainName: environment.businessMailDomainName,
    contactEmail: environment.contactEmail,
    contactName: environment.contactName,
    customMailFromSubdomain: environment.customMailFromSubdomain,
    env,
    googleTagManagerId: environment.googleTagManagerId,
    indexNowKey: environment.indexNowKey,
    notificationRecipientEmail: environment.notificationRecipientEmail,
    notificationSenderEmail: environment.notificationSenderEmail,
    notificationSenderName: environment.notificationSenderName,
    rootDomainName: environment.rootDomainName,
    websiteDomainName: environment.websiteDomainName,
  };
};

describe(
  "AwsSolutionsChecks",
  () => {
    it(
      "passes the LandingPageStage standalone without pipeline suppressions",
      () => {
        const app = createTestApp();

        new LandingPageStage(
          app,
          "ProdStage",
          stageProps(),
        );

        const pack = new AwsSolutionsChecks(
          app,
          { verbose: false },
        );
        const report = pack.validateScope(app);

        expect(report.violations)
          .toEqual([]);
        expect(Validations.of(app))
          .toBeDefined();
      },
    );

    it(
      "passes the pipeline stack without suppressions leaking into the stage",
      () => {
        const app = createTestApp();

        new LandingPagePipelineStack(
          app,
          "Pipeline",
          {
            assets: createTestAssets(),
            env,
            environments: config.environments,
            repository: config.repository,
          },
        );

        const pack = new AwsSolutionsChecks(
          app,
          { verbose: false },
        );
        const report = pack.validateScope(app);

        expect(report.violations)
          .toEqual([]);
      },
    );
  },
);
