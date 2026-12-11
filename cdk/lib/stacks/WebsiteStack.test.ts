import { Template } from "aws-cdk-lib/assertions";
import { describe, expect, it } from "vitest";

import {
  buildWebsiteContentSecurityPolicy,
  PERMISSIONS_POLICY,
} from "../constants/headers";
import {
  createPublicInfrastructure,
  createTestApp,
  createWebsiteEdge,
  createWebsiteStack,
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
  DefaultCacheBehavior: {
    FunctionAssociations: { EventType: string }[]
    ViewerProtocolPolicy: string
  }
  Origins: {
    OriginAccessControlId?: unknown
    S3OriginConfig?: { OriginAccessIdentity?: string }
  }[]
  ViewerCertificate: {
    MinimumProtocolVersion: string
    SslSupportMethod: string
  }
}

interface ResponseHeadersConfig {
  CustomHeadersConfig: { Items: { Header: string, Value: string }[] }
  SecurityHeadersConfig: {
    ContentSecurityPolicy: { ContentSecurityPolicy: string }
    ContentTypeOptions: { Override: boolean }
    FrameOptions: { FrameOption: string }
    ReferrerPolicy: { ReferrerPolicy: string }
    StrictTransportSecurity: {
      AccessControlMaxAgeSec: number
      IncludeSubdomains: boolean
      Preload: boolean
    }
  }
}

interface TemplateJson {
  Resources: Record<string, CloudFormationResource>
}

const renderTemplate = (stack: ReturnType<typeof createWebsiteStack>) =>
  Template.fromStack(stack)
    .toJSON() as unknown as TemplateJson;

const resourcesOfType = (
  template: TemplateJson,
  type: string,
): CloudFormationResource[] =>
  Object.values(template.Resources)
    .filter(resource => resource.Type === type);

describe(
  "WebsiteStack",
  () => {
    const app = createTestApp();
    const infrastructure = createPublicInfrastructure(app);
    const edge = createWebsiteEdge(
      app,
      infrastructure.hostedZone,
    );
    const template = renderTemplate(createWebsiteStack(
      app,
      edge.certificate,
      infrastructure.hostedZone,
    ));

    it(
      "serves both apex and www domains over redirect-to-https",
      () => {
        const [distribution] = resourcesOfType(
          template,
          "AWS::CloudFront::Distribution",
        );
        const config = distribution.Properties.DistributionConfig as
          DistributionConfig;

        expect(config.Aliases)
          .toEqual([
            "mileszko.pl",
            "www.mileszko.pl",
          ]);
        expect(config.DefaultCacheBehavior.ViewerProtocolPolicy)
          .toBe("redirect-to-https");
        expect(config.ViewerCertificate)
          .toMatchObject({
            MinimumProtocolVersion: "TLSv1.2_2021",
            SslSupportMethod: "sni-only",
          });
      },
    );

    it(
      "uses Origin Access Control instead of a legacy OAI",
      () => {
        const [distribution] = resourcesOfType(
          template,
          "AWS::CloudFront::Distribution",
        );
        const [origin] = (distribution.Properties.DistributionConfig as
          DistributionConfig).Origins;

        expect(origin.OriginAccessControlId)
          .toBeDefined();
        expect(origin.S3OriginConfig?.OriginAccessIdentity)
          .toBe("");
      },
    );

    it(
      "attaches both viewer request and response functions",
      () => {
        const [distribution] = resourcesOfType(
          template,
          "AWS::CloudFront::Distribution",
        );
        const associations = (distribution.Properties.DistributionConfig as
          DistributionConfig).DefaultCacheBehavior.FunctionAssociations;

        expect(associations.map(association => association.EventType))
          .toEqual([
            "viewer-request",
            "viewer-response",
          ]);
        expect(resourcesOfType(template, "AWS::CloudFront::Function"))
          .toHaveLength(2);
      },
    );

    it(
      "maps 403 and 404 responses to the prerendered 404 page",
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
              ResponseCode: 404,
              ResponsePagePath: "/404.html",
            },
            {
              ErrorCode: 404,
              ResponseCode: 404,
              ResponsePagePath: "/404.html",
            },
          ]);
      },
    );

    it(
      "ships the full CSP, HSTS and security header policy",
      () => {
        const [policy] = resourcesOfType(
          template,
          "AWS::CloudFront::ResponseHeadersPolicy",
        );
        const config = policy.Properties.ResponseHeadersPolicyConfig as
          ResponseHeadersConfig;

        expect(config.SecurityHeadersConfig.ContentSecurityPolicy
          .ContentSecurityPolicy)
          .toBe(buildWebsiteContentSecurityPolicy("api.mileszko.pl"));
        expect(config.SecurityHeadersConfig.StrictTransportSecurity)
          .toEqual({
            AccessControlMaxAgeSec: 31_536_000,
            IncludeSubdomains: true,
            Override: true,
            Preload: false,
          });
        expect(config.SecurityHeadersConfig.FrameOptions.FrameOption)
          .toBe("DENY");
        expect(config.SecurityHeadersConfig.ContentTypeOptions.Override)
          .toBe(true);
        expect(config.SecurityHeadersConfig.ReferrerPolicy.ReferrerPolicy)
          .toBe("strict-origin-when-cross-origin");
        expect(config.CustomHeadersConfig.Items)
          .toEqual([
            {
              Header: "Permissions-Policy",
              Override: true,
              Value: PERMISSIONS_POLICY,
            },
          ]);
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
      "publishes apex and www A/AAAA alias records",
      () => {
        const records = resourcesOfType(
          template,
          "AWS::Route53::RecordSet",
        );

        expect(records)
          .toHaveLength(4);
        expect(records.map(record => record.Properties.Type))
          .toEqual(expect.arrayContaining([
            "A",
            "AAAA",
          ]));
      },
    );

    it(
      "deploys the built website through a bucket deployment",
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
