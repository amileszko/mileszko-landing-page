import { Template } from "aws-cdk-lib/assertions";
import { describe, expect, it } from "vitest";

import {
  config,
  createTestApp,
  createTestAssets,
  env,
} from "../testing/stackFixtures";
import { LandingPagePipelineStack } from "./LandingPagePipelineStack";

interface CloudFormationResource {
  Properties: Record<string, unknown>
  Type: string
}

interface PipelineAction {
  ActionTypeId: {
    Category: string
    Provider: string
  }
  Name: string
}

interface PipelineStage {
  Actions: PipelineAction[]
  Name: string
}

interface TemplateJson {
  Resources: Record<string, CloudFormationResource>
}

const renderTemplate = (
  stack: ReturnType<typeof createLandingPagePipeline>,
) => Template.fromStack(stack)
  .toJSON() as unknown as TemplateJson;

const createLandingPagePipeline = (app: ReturnType<typeof createTestApp>) =>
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

const resourcesOfType = (
  template: TemplateJson,
  type: string,
): CloudFormationResource[] =>
  Object.values(template.Resources)
    .filter(resource => resource.Type === type);

const buildProjectContaining = (
  template: TemplateJson,
  command: string,
): CloudFormationResource | undefined =>
  resourcesOfType(
    template,
    "AWS::CodeBuild::Project",
  )
    .find((project) => {
      const source = project.Properties.Source as {
        BuildSpec?: string
      };

      return source.BuildSpec?.includes(command) ?? false;
    });

describe(
  "LandingPagePipelineStack",
  () => {
    const template = renderTemplate(
      createLandingPagePipeline(createTestApp()),
    );

    it(
      "runs source, synth, self-mutation, assets and prod stages in order",
      () => {
        const [pipeline] = resourcesOfType(
          template,
          "AWS::CodePipeline::Pipeline",
        );
        const stages = pipeline.Properties.Stages as PipelineStage[];

        expect(stages.map(stage => stage.Name))
          .toEqual([
            "Source",
            "Build",
            "UpdatePipeline",
            "Assets",
            "prod",
          ]);
      },
    );

    it(
      "gates production behind a manual approval",
      () => {
        const [pipeline] = resourcesOfType(
          template,
          "AWS::CodePipeline::Pipeline",
        );
        const production = (pipeline.Properties.Stages as PipelineStage[])
          .find(stage => stage.Name === "prod");

        expect(production?.Actions[0])
          .toMatchObject({
            ActionTypeId: {
              Category: "Approval",
              Provider: "Manual",
            },
            Name: "ApproveProdDeployment",
          });
      },
    );

    it(
      "deploys all five application stacks after approval",
      () => {
        const [pipeline] = resourcesOfType(
          template,
          "AWS::CodePipeline::Pipeline",
        );
        const production = (pipeline.Properties.Stages as PipelineStage[])
          .find(stage => stage.Name === "prod");
        const deployedStacks = production?.Actions
          .filter(action => action.ActionTypeId.Category === "Deploy")
          .map(action => action.Name) ?? [];

        for (const stackName of [
          "ApiStack",
          "AdminWebsiteStack",
          "PublicInfrastructureStack",
          "WebsiteEdgeStack",
          "WebsiteStack",
        ]) {
          expect(deployedStacks)
            .toContain(`${stackName}.Deploy`);
        }
      },
    );

    it(
      "sets CI=true and clones git metadata for the synth build",
      () => {
        const build = buildProjectContaining(
          template,
          "pnpm cdk:synth",
        );
        const environment = build?.Properties.Environment as {
          EnvironmentVariables?: { Name: string, Value: string }[]
        };
        const [pipeline] = resourcesOfType(
          template,
          "AWS::CodePipeline::Pipeline",
        );
        const sourceStage = (pipeline.Properties.Stages as PipelineStage[])
          .find(stage => stage.Name === "Source");
        const sourceAction = sourceStage?.Actions[0] as PipelineAction & {
          Configuration?: Record<string, string>
        };

        expect(environment.EnvironmentVariables)
          .toContainEqual(expect.objectContaining({
            Name: "CI",
            Value: "true",
          }));
        expect(sourceAction.Configuration?.OutputArtifactFormat)
          .toBe("CODEBUILD_CLONE_REF");
      },
    );

    it(
      "runs fast gates and mutation testing before the slow E2E build",
      () => {
        const build = buildProjectContaining(
          template,
          "pnpm cdk:synth",
        );
        const source = build?.Properties.Source as {
          BuildSpec?: string
        };
        const spec = source.BuildSpec ?? "";
        const orderedCommands = [
          "pnpm lint",
          "pnpm check-types",
          "pnpm test:coverage:unit",
          "pnpm audit:dependencies",
          "pnpm scan:secrets",
          "pnpm test:mutation",
          "pnpm exec playwright install --with-deps chromium",
          "pnpm test:coverage:e2e",
          "node scripts/check-build-size.mjs --app website",
          `INDEXNOW_KEY=${config.environments.prod.indexNowKey} node website/scripts/check-seo-build.mjs`,
          "pnpm --filter @mileszko-landing-page/admin build",
          "node scripts/check-build-size.mjs --app admin",
          "node scripts/check-admin-csp-shell.mjs",
          "pnpm cdk:synth",
        ];
        const positions = orderedCommands.map((command) => {
          const index = spec.indexOf(command);

          expect(index, `missing ${command}`)
            .toBeGreaterThanOrEqual(0);

          return index;
        });

        expect(positions)
          .toEqual([...positions].sort((left, right) => left - right));
      },
    );

    it(
      "passes the IndexNow key to the synth build and delivery checks",
      () => {
        const build = buildProjectContaining(
          template,
          "pnpm cdk:synth",
        );
        const source = build?.Properties.Source as {
          BuildSpec?: string
        };
        const indexNowKey = config.environments.prod.indexNowKey;

        expect(source.BuildSpec)
          .toContain(`INDEXNOW_KEY=${indexNowKey} pnpm --filter @mileszko-landing-page/website build`);
        expect(source.BuildSpec)
          .toContain(`INDEXNOW_KEY=${indexNowKey} node website/scripts/check-seo-build.mjs`);

        const delivery = buildProjectContaining(
          template,
          "scripts/check-delivery.mjs",
        );
        const deliverySource = delivery?.Properties.Source as {
          BuildSpec?: string
        };

        expect(deliverySource.BuildSpec)
          .toContain(`--indexnow-key ${indexNowKey}`);
      },
    );

    it(
      "runs post-deploy delivery checks with production origins",
      () => {
        const delivery = buildProjectContaining(
          template,
          "scripts/check-delivery.mjs",
        );
        const source = delivery?.Properties.Source as {
          BuildSpec?: string
        };

        expect(source.BuildSpec)
          .toContain("scripts/check-delivery.mjs");
        expect(source.BuildSpec)
          .toContain("--origin https://mileszko.pl");
        expect(source.BuildSpec)
          .toContain("--admin-origin https://admin.mileszko.pl");
        expect(source.BuildSpec)
          .toContain("--api-origin https://api.mileszko.pl");
        expect(source.BuildSpec)
          .toContain("--admin-api-origin https://api.admin.mileszko.pl");
        expect(source.BuildSpec)
          .not.toContain("npm install -g pnpm");
        expect(source.BuildSpec)
          .not.toContain("pnpm install --frozen-lockfile");
      },
    );

    it(
      "places the delivery check after production deployment",
      () => {
        const [pipeline] = resourcesOfType(
          template,
          "AWS::CodePipeline::Pipeline",
        );
        const production = (pipeline.Properties.Stages as PipelineStage[])
          .find(stage => stage.Name === "prod");
        const actions = (production?.Actions ?? []) as (PipelineAction & {
          RunOrder?: number
        })[];
        const delivery = actions.find(action =>
          action.Name === "PostDeployDelivery");
        const deploymentRunOrders = actions
          .filter(action => action.ActionTypeId.Category === "Deploy")
          .map(action => action.RunOrder ?? 0);

        expect(delivery)
          .toBeDefined();
        expect(delivery?.ActionTypeId.Category)
          .toBe("Build");
        expect(delivery?.RunOrder)
          .toBeGreaterThan(Math.max(...deploymentRunOrders));
      },
    );
  },
);
