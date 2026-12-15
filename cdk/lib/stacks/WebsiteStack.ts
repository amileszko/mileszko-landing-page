import { Duration, RemovalPolicy, type StackProps } from "aws-cdk-lib";
import { Stack, Validations } from "aws-cdk-lib";
import { type ICertificate } from "aws-cdk-lib/aws-certificatemanager";
import {
  Function as CloudFrontFunction,
  Distribution,
  FunctionCode,
  FunctionEventType,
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
import path from "node:path";

import {
  buildWebsiteContentSecurityPolicy,
  PERMISSIONS_POLICY,
} from "../constants/headers";
import { HSTS_MAX_AGE_SECONDS } from "../constants/security";
import { type WebsiteAssets } from "../types/assets";

interface WebsiteStackProps extends StackProps {
  apiDomainName: string
  assets: WebsiteAssets
  certificate: ICertificate
  googleTagManagerId: string
  hostedZone: IHostedZone
  indexNowKey: string
  websiteDomainName: string
}

class WebsiteStack extends Stack {
  constructor(scope: Construct, id: string, props: WebsiteStackProps) {
    super(
      scope,
      id,
      {
        ...props,
        terminationProtection: true,
      },
    );

    const wwwWebsiteDomainName = `www.${props.websiteDomainName}`;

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

    const viewerRequestFunction = new CloudFrontFunction(
      this,
      "ViewerRequestFunction",
      {
        code: FunctionCode.fromFile({
          filePath: path.join(
            import.meta.dirname,
            "..",
            "functions",
            "url-normalization-function.js",
          ),
        }),
      },
    );

    const cacheHeadersFunction = new CloudFrontFunction(
      this,
      "CacheHeadersFunction",
      {
        code: FunctionCode.fromFile({
          filePath: path.join(
            import.meta.dirname,
            "..",
            "functions",
            "cache-headers-function.js",
          ),
        }),
      },
    );

    const responseHeadersPolicy = new ResponseHeadersPolicy(
      this,
      "ResponseHeadersPolicy",
      {
        customHeadersBehavior: {
          customHeaders: [
            {
              header: "Permissions-Policy",
              override: true,
              value: PERMISSIONS_POLICY,
            },
          ],
        },
        securityHeadersBehavior: {
          contentSecurityPolicy: {
            contentSecurityPolicy: buildWebsiteContentSecurityPolicy(
              props.apiDomainName,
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
          functionAssociations: [
            {
              eventType: FunctionEventType.VIEWER_REQUEST,
              function: viewerRequestFunction,
            },
            {
              eventType: FunctionEventType.VIEWER_RESPONSE,
              function: cacheHeadersFunction,
            },
          ],
          origin: S3BucketOrigin.withOriginAccessControl(deployBucket),
          responseHeadersPolicy: responseHeadersPolicy,
          viewerProtocolPolicy: ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
        },
        defaultRootObject: "index.html",
        domainNames: [
          props.websiteDomainName,
          wwwWebsiteDomainName,
        ],
        errorResponses: [
          {
            httpStatus: 403,
            responseHttpStatus: 404,
            responsePagePath: "/404.html",
          },
          {
            httpStatus: 404,
            responseHttpStatus: 404,
            responsePagePath: "/404.html",
          },
        ],
        priceClass: PriceClass.PRICE_CLASS_100,
      },
    );

    new ARecord(
      this,
      "AliasRecord",
      {
        recordName: props.websiteDomainName + ".",
        target: RecordTarget.fromAlias(new CloudFrontTarget(distribution)),
        zone: props.hostedZone,
      },
    );

    new AaaaRecord(
      this,
      "AliasIpv6Record",
      {
        recordName: props.websiteDomainName + ".",
        target: RecordTarget.fromAlias(new CloudFrontTarget(distribution)),
        zone: props.hostedZone,
      },
    );

    new ARecord(
      this,
      "WwwAliasRecord",
      {
        recordName: wwwWebsiteDomainName + ".",
        target: RecordTarget.fromAlias(new CloudFrontTarget(distribution)),
        zone: props.hostedZone,
      },
    );

    new AaaaRecord(
      this,
      "WwwAliasIpv6Record",
      {
        recordName: wwwWebsiteDomainName + ".",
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
        sources: [props.assets.deploySource],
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
          "The website bucket is private and fronted by CloudFront; S3 access logs are not required.",
      });
    Validations.of(distribution)
      .acknowledge({
        id: "AwsSolutions-CFR1",
        reason:
          "The public marketing site intentionally serves a global audience without geo restrictions.",
      });
    Validations.of(distribution)
      .acknowledge({
        id: "AwsSolutions-CFR2",
        reason:
          "AWS WAF is not configured for this static marketing site; the API is protected separately.",
      });
    Validations.of(distribution)
      .acknowledge({
        id: "AwsSolutions-CFR3",
        reason:
          "CloudFront access logging is omitted to avoid additional log storage costs for this static site.",
      });
  }
}

export { WebsiteStack };

