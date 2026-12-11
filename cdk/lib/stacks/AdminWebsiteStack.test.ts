import { Template } from "aws-cdk-lib/assertions";
import { describe, expect, it } from "vitest";

import {
  buildAdminContentSecurityPolicy,
  CACHE_CONTROL_NO_STORE,
  PERMISSIONS_POLICY,
  X_ROBOTS_TAG,
} from "../constants/headers";
import {
  createAdminWebsiteStack,
  createPublicInfrastructure,
  createTestApp,
  createWebsiteEdge,
} from "../testing/stackFixtures";

interface CloudFormationResource {
  Properties: Record<string, unknown>
  Type: string
}

interface DistributionConfig {
  Aliases: string[]
  CustomErrorResponses: {
    ErrorCode: number
    ResponseCode: number
    ResponsePagePath: string
  }[]
  DefaultCacheBehavior: { ViewerProtocolPolicy: string }
}

interface ResponseHeadersConfig {
  CustomHeadersConfig: { Items: { Header: string, Value: string }[] }
  SecurityHeadersConfig: {
    ContentSecurityPolicy: { ContentSecurityPolicy: string }
  }
}

interface TemplateJson {
  Resources: Record<string, CloudFormationResource>
}

const renderTemplate = (
  stack: ReturnType<typeof createAdminWebsiteStack>,
) => Template.fromStack(stack)
  .toJSON() as unknown as TemplateJson;

const resourcesOfType = (
  template: TemplateJson,
  type: string,
): CloudFormationResource[] =>
  Object.values(template.Resources)
    .filter(resource => resource.Type === type);

describe(
  "AdminWebsiteStack",
  () => {
    const app = createTestApp();
    const infrastructure = createPublicInfrastructure(app);
    const edge = createWebsiteEdge(
      app,
      infrastructure.hostedZone,
    );
    const template = renderTemplate(createAdminWebsiteStack(
      app,
      edge.certificate,
      infrastructure.hostedZone,
    ));

    it(
      "serves only the admin domain over redirect-to-https",
      () => {
        const [distribution] = resourcesOfType(
          template,
          "AWS::CloudFront::Distribution",
        );
        const config = distribution.Properties.DistributionConfig as
          DistributionConfig;

        expect(config.Aliases)
          .toEqual(["admin.mileszko.pl"]);
        expect(config.DefaultCacheBehavior.ViewerProtocolPolicy)
          .toBe("redirect-to-https");
      },
    );

    it(
      "rewrites SPA 403/404 responses to the admin index",
      () => {
        const [distribution] = resourcesOfType(
          template,
          "AWS::CloudFront::Distribution",
        );

        const config = distribution.Properties.DistributionConfig as
          DistributionConfig;

        expect(config.CustomErrorResponses)
          .toEqual([
            {
              ErrorCode: 403,
              ResponseCode: 200,
              ResponsePagePath: "/index.html",
            },
            {
              ErrorCode: 404,
              ResponseCode: 200,
              ResponsePagePath: "/index.html",
            },
          ]);
      },
    );

    it(
      "sets no-store, noindex and the strict admin CSP",
      () => {
        const [policy] = resourcesOfType(
          template,
          "AWS::CloudFront::ResponseHeadersPolicy",
        );
        const config = policy.Properties.ResponseHeadersPolicyConfig as
          ResponseHeadersConfig;
        const headers = config.CustomHeadersConfig.Items;

        expect(headers)
          .toEqual(expect.arrayContaining([
            {
              Header: "Cache-Control",
              Override: true,
              Value: CACHE_CONTROL_NO_STORE,
            },
            {
              Header: "Permissions-Policy",
              Override: true,
              Value: PERMISSIONS_POLICY,
            },
            {
              Header: "X-Robots-Tag",
              Override: true,
              Value: X_ROBOTS_TAG,
            },
          ]));

        const csp = config.SecurityHeadersConfig.ContentSecurityPolicy
          .ContentSecurityPolicy;

        expect(csp)
          .toBe(buildAdminContentSecurityPolicy("api.admin.mileszko.pl"));
        expect(csp)
          .toContain("script-src 'self';");
        expect(csp)
          .not.toContain("script-src 'self' 'unsafe-inline'");
        expect(csp)
          .not.toContain("unsafe-eval");
      },
    );

    it(
      "blocks public access and denies insecure S3 transport",
      () => {
        const [bucket] = resourcesOfType(
          template,
          "AWS::S3::Bucket",
        );

        expect(bucket.Properties.PublicAccessBlockConfiguration)
          .toEqual({
            BlockPublicAcls: true,
            BlockPublicPolicy: true,
            IgnorePublicAcls: true,
            RestrictPublicBuckets: true,
          });

        const [policy] = resourcesOfType(
          template,
          "AWS::S3::BucketPolicy",
        );

        expect(JSON.stringify(policy.Properties.PolicyDocument))
          .toContain("aws:SecureTransport");
      },
    );

    it(
      "creates apex admin A and AAAA alias records",
      () => {
        const records = resourcesOfType(
          template,
          "AWS::Route53::RecordSet",
        );

        expect(records)
          .toHaveLength(2);
        expect(records.map(record => record.Properties.Type))
          .toEqual(expect.arrayContaining([
            "A",
            "AAAA",
          ]));
      },
    );

    it(
      "deploys admin static assets",
      () => {
        expect(resourcesOfType(
          template,
          "Custom::CDKBucketDeployment",
        ))
          .toHaveLength(1);
      },
    );
  },
);
