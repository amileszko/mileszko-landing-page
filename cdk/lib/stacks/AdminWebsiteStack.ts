import { Duration, RemovalPolicy, type StackProps } from "aws-cdk-lib";
import { Stack, Validations } from "aws-cdk-lib";
import { type ICertificate } from "aws-cdk-lib/aws-certificatemanager";
import {
  Distribution,
  HeadersFrameOption,
  HeadersReferrerPolicy,
  PriceClass,
  ResponseHeadersPolicy,
  ViewerProtocolPolicy,
} from "aws-cdk-lib/aws-cloudfront";
import { S3BucketOrigin } from "aws-cdk-lib/aws-cloudfront-origins";
import {
  AaaaRecord,
  ARecord,
  type IHostedZone,
  RecordTarget,
} from "aws-cdk-lib/aws-route53";
import { CloudFrontTarget } from "aws-cdk-lib/aws-route53-targets";
import {
  BlockPublicAccess,
  Bucket,
  BucketAccessControl,
} from "aws-cdk-lib/aws-s3";
import { BucketDeployment } from "aws-cdk-lib/aws-s3-deployment";
import { type Construct } from "constructs";

import {
  buildAdminContentSecurityPolicy,
  CACHE_CONTROL_NO_STORE,
  PERMISSIONS_POLICY,
  X_ROBOTS_TAG,
} from "../constants/headers";
import { HSTS_MAX_AGE_SECONDS } from "../constants/security";
import { type AdminWebsiteAssets } from "../types/assets";

interface AdminWebsiteStackProps extends StackProps {
  adminApiDomainName: string
  adminWebsiteDomainName: string
  assets: AdminWebsiteAssets
  certificate: ICertificate
  hostedZone: IHostedZone
  websiteDomainName: string
}

class AdminWebsiteStack extends Stack {
  constructor(scope: Construct, id: string, props: AdminWebsiteStackProps) {
    super(
      scope,
      id,
      {
        ...props,
        terminationProtection: true,
      },
    );

    const deployBucket = new Bucket(
      this,
      "DeployBucket",
      {
        accessControl: BucketAccessControl.PRIVATE,
        blockPublicAccess: BlockPublicAccess.BLOCK_ALL,
        enforceSSL: true,
        removalPolicy: RemovalPolicy.RETAIN,
      },
    );

    const responseHeadersPolicy = new ResponseHeadersPolicy(
      this,
      "ResponseHeadersPolicy",
      {
        customHeadersBehavior: {
          customHeaders: [
            {
              header: "Cache-Control",
              override: true,
              value: CACHE_CONTROL_NO_STORE,
            },
            {
              header: "Permissions-Policy",
              override: true,
              value: PERMISSIONS_POLICY,
            },
            {
              header: "X-Robots-Tag",
              override: true,
              value: X_ROBOTS_TAG,
            },
          ],
        },
        securityHeadersBehavior: {
          contentSecurityPolicy: {
            contentSecurityPolicy: buildAdminContentSecurityPolicy(
              props.adminApiDomainName,
            ),
            override: true,
          },
          contentTypeOptions: { override: true },
          frameOptions: {
            frameOption: HeadersFrameOption.DENY,
            override: true,
          },
          referrerPolicy: {
            override: true,
            referrerPolicy:
              HeadersReferrerPolicy.STRICT_ORIGIN_WHEN_CROSS_ORIGIN,
          },
          strictTransportSecurity: {
            accessControlMaxAge: Duration.seconds(HSTS_MAX_AGE_SECONDS),
            includeSubdomains: true,
            override: true,
            preload: false,
          },
        },
      },
    );

    const distribution = new Distribution(
      this,
      "Distribution",
      {
        certificate: props.certificate,
        defaultBehavior: {
          origin: S3BucketOrigin.withOriginAccessControl(deployBucket),
          responseHeadersPolicy: responseHeadersPolicy,
          viewerProtocolPolicy: ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
        },
        defaultRootObject: "index.html",
        domainNames: [props.adminWebsiteDomainName],
        errorResponses: [
          {
            httpStatus: 403,
            responseHttpStatus: 200,
            responsePagePath: "/index.html",
          },
          {
            httpStatus: 404,
            responseHttpStatus: 200,
            responsePagePath: "/index.html",
          },
        ],
        priceClass: PriceClass.PRICE_CLASS_100,
      },
    );

    new ARecord(
      this,
      "AliasRecord",
      {
        recordName: props.adminWebsiteDomainName + ".",
        target: RecordTarget.fromAlias(new CloudFrontTarget(distribution)),
        zone: props.hostedZone,
      },
    );

    new AaaaRecord(
      this,
      "AliasIpv6Record",
      {
        recordName: props.adminWebsiteDomainName + ".",
        target: RecordTarget.fromAlias(new CloudFrontTarget(distribution)),
        zone: props.hostedZone,
      },
    );

    const deployment = new BucketDeployment(
      this,
      "BucketDeployment",
      {
        destinationBucket: deployBucket,
        distribution: distribution,
        distributionPaths: ["/*"],
        sources: props.assets.deploySources,
      },
    );

    Validations.of(deployment)
      .acknowledge({
        id: "AwsSolutions-IAM5",
        reason:
          "CDK BucketDeployment requires prefix-wide object actions to sync assets and invalidate CloudFront.",
      });
    Validations.of(deployment)
      .acknowledge({
        id: "AwsSolutions-L1",
        reason:
          "The CDK BucketDeployment helper runtime is managed by aws-cdk-lib.",
      });
    for (const node of this.node.findAll()) {
      if (!node.node.id.includes("CDKBucketDeployment")) {
        continue;
      }

      Validations.of(node)
        .acknowledge({
          id: "AwsSolutions-IAM4",
          reason:
            "The CDK BucketDeployment helper uses the AWS-managed Lambda basic execution policy.",
        });
      Validations.of(node)
        .acknowledge({
          id: "AwsSolutions-IAM5",
          reason:
            "The CDK BucketDeployment helper requires prefix-wide S3 actions to sync assets and invalidate CloudFront.",
        });
      Validations.of(node)
        .acknowledge({
          id: "AwsSolutions-L1",
          reason:
            "The CDK BucketDeployment helper runtime is managed by aws-cdk-lib.",
        });
    }
    Validations.of(deployBucket)
      .acknowledge({
        id: "AwsSolutions-S1",
        reason:
          "The admin bucket is private and fronted by CloudFront; S3 access logs are not required.",
      });
    Validations.of(distribution)
      .acknowledge({
        id: "AwsSolutions-CFR1",
        reason:
          "The admin UI is intentionally reachable globally; access is protected by Cognito and private content.",
      });
    Validations.of(distribution)
      .acknowledge({
        id: "AwsSolutions-CFR2",
        reason:
          "AWS WAF is not configured for this low-volume admin UI; the API is protected by Cognito and throttling.",
      });
    Validations.of(distribution)
      .acknowledge({
        id: "AwsSolutions-CFR3",
        reason:
          "CloudFront access logging is omitted to avoid additional log storage costs; API and Lambda logs provide audit detail.",
      });
  }
}

export { AdminWebsiteStack };
