import { Duration, Stack, type StackProps, Validations } from "aws-cdk-lib";
import { BuildSpec, ComputeType } from "aws-cdk-lib/aws-codebuild";
import { PipelineType } from "aws-cdk-lib/aws-codepipeline";
import {
  CodeBuildStep,
  CodePipeline,
  CodePipelineSource,
  ManualApprovalStep,
} from "aws-cdk-lib/pipelines";
import { type Construct } from "constructs";

import { type Environment, type Repository } from "../../config/config";
import { NODE_RUNTIME_VERSION, PNPM_VERSION } from "../constants/build";
import { LandingPageStage } from "../stages/LandingPageStage";
import { type StageAssets } from "../types/assets";

interface LandingPagePipelineStackProps extends StackProps {
  assets: StageAssets
  environments: {
    prod: Environment
  }
  repository: Repository
}

class LandingPagePipelineStack extends Stack {
  constructor(
    scope: Construct,
    id: string,
    props: LandingPagePipelineStackProps,
  ) {
    super(
      scope,
      id,
      {
        ...props,
        terminationProtection: true,
      },
    );

    const source = CodePipelineSource.connection(
      `${props.repository.owner}/${props.repository.name}`,
      props.repository.branch,
      {
        codeBuildCloneOutput: true,
        connectionArn: props.repository.connectionArn,
        triggerOnPush: true,
      },
    );

    const synth = new CodeBuildStep(
      "Synth",
      {
        buildEnvironment: {
          computeType: ComputeType.LARGE,
          environmentVariables: {
            CI: { value: "true" },
          },
        },
        commands: [
          `npm install -g pnpm@${PNPM_VERSION}`,
          "pnpm --version",
          "pnpm install --frozen-lockfile",
          "pnpm lint",
          "pnpm check-types",
          "pnpm test:coverage:unit",
          "pnpm audit:dependencies",
          "pnpm scan:secrets",
          "pnpm test:mutation",
          "pnpm exec playwright install --with-deps chromium",
          "pnpm test:coverage:e2e",
          `API_URL=https://${props.environments.prod.apiDomainName} HOST_NAME=https://${props.environments.prod.websiteDomainName} GOOGLE_TAG_MANAGER_ID=${props.environments.prod.googleTagManagerId} INDEXNOW_KEY=${props.environments.prod.indexNowKey} pnpm --filter @mileszko-landing-page/website build`,
          "node scripts/check-build-size.mjs --app website",
          `INDEXNOW_KEY=${props.environments.prod.indexNowKey} node website/scripts/check-seo-build.mjs`,
          `ADMIN_API_URL=https://${props.environments.prod.adminApiDomainName} WEBSITE_ORIGIN=https://${props.environments.prod.websiteDomainName} pnpm --filter @mileszko-landing-page/admin build`,
          "node scripts/check-build-size.mjs --app admin",
          "node scripts/check-admin-csp-shell.mjs",
          "pnpm cdk:synth",
        ],
        input: source,
        partialBuildSpec: BuildSpec.fromObject({
          phases: {
            install: {
              "runtime-versions": {
                nodejs: NODE_RUNTIME_VERSION,
              },
            },
          },
        }),
        primaryOutputDirectory: "cdk/cdk.out",
        timeout: Duration.hours(2),
      },
    );

    const postDeployDelivery = new CodeBuildStep(
      "PostDeployDelivery",
      {
        buildEnvironment: {
          computeType: ComputeType.MEDIUM,
        },
        commands: [
          `node scripts/check-delivery.mjs --origin https://${props.environments.prod.websiteDomainName} --admin-origin https://${props.environments.prod.adminWebsiteDomainName} --api-origin https://${props.environments.prod.apiDomainName} --admin-api-origin https://${props.environments.prod.adminApiDomainName} --indexnow-key ${props.environments.prod.indexNowKey}`,
        ],
        input: source,
        partialBuildSpec: BuildSpec.fromObject({
          phases: {
            install: {
              "runtime-versions": {
                nodejs: NODE_RUNTIME_VERSION,
              },
            },
          },
        }),
      },
    );

    const pipelineName = "LandingPagePipeline";

    const landingPagePipeline = new CodePipeline(
      this,
      "LandingPagePipeline",
      {
        dockerEnabledForSynth: true,
        pipelineName: pipelineName,
        pipelineType: PipelineType.V2,
        synth: synth,
      },
    );

    landingPagePipeline.addStage(
      new LandingPageStage(
        this,
        "prod",
        {
          adminApiDomainName: props.environments.prod.adminApiDomainName,
          adminInboxReplyEmail:
            props.environments.prod.adminInboxReplyEmail,
          adminReceiptRuleSetName:
            props.environments.prod.adminReceiptRuleSetName,
          adminUserPoolDomainPrefix:
            props.environments.prod.adminUserPoolDomainPrefix,
          adminUserPoolName: props.environments.prod.adminUserPoolName,
          adminWebsiteDomainName:
            props.environments.prod.adminWebsiteDomainName,
          apiDomainName: props.environments.prod.apiDomainName,
          apiStageName: props.environments.prod.apiStageName,
          assets: props.assets,
          businessMailboxes: props.environments.prod.businessMailboxes,
          businessMailDomainName:
            props.environments.prod.businessMailDomainName,
          contactEmail: props.environments.prod.contactEmail,
          contactName: props.environments.prod.contactName,
          customMailFromSubdomain:
            props.environments.prod.customMailFromSubdomain,
          env: {
            account: Stack.of(this).account,
            region: Stack.of(this).region,
          },
          googleTagManagerId: props.environments.prod.googleTagManagerId,
          indexNowKey: props.environments.prod.indexNowKey,
          notificationRecipientEmail:
            props.environments.prod.notificationRecipientEmail,
          notificationSenderEmail:
            props.environments.prod.notificationSenderEmail,
          notificationSenderName:
            props.environments.prod.notificationSenderName,
          rootDomainName: props.environments.prod.rootDomainName,
          websiteDomainName: props.environments.prod.websiteDomainName,
        },
      ),
      {
        post: [postDeployDelivery],
        pre: [new ManualApprovalStep("ApproveProdDeployment")],
      },
    );

    Validations.of(landingPagePipeline)
      .acknowledge({
        id: "AwsSolutions-CB4",
        reason:
          "CDK Pipelines creates ephemeral CodeBuild projects for synth, assets and deployment checks; build artifacts are not retained long enough to require a customer-managed KMS key.",
      });
    Validations.of(landingPagePipeline)
      .acknowledge({
        id: "AwsSolutions-IAM5",
        reason:
          "CDK Pipelines generates wildcard actions and resource ARNs for its artifact bucket, cross-region replication, CodeBuild log groups and report groups; these are scoped to pipeline-owned resources and required for the generated pipeline to operate.",
      });
    Validations.of(landingPagePipeline)
      .acknowledge({
        id: "AwsSolutions-S1",
        reason:
          "The pipeline artifact and cross-region replication buckets are CDK-managed internal buckets used only by CodePipeline; server access logs are not required.",
      });

    for (const node of this.node.root.node.findAll()) {
      if (!node.node.path.includes("CrossRegionCodePipelineReplicationBucket")) {
        continue;
      }

      Validations.of(node)
        .acknowledge({
          id: "AwsSolutions-S1",
          reason:
            "The cross-region CodePipeline replication bucket is CDK-managed internal infrastructure; server access logs are not required.",
        });
    }
  }
}

export { LandingPagePipelineStack };
