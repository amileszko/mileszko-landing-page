import { Duration, RemovalPolicy, type StackProps } from "aws-cdk-lib";
import { DockerImage, Stack } from "aws-cdk-lib";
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
import { BucketDeployment, Source } from "aws-cdk-lib/aws-s3-deployment";
import { type Construct } from "constructs";
import path from "node:path";

import {
  NODE_DOCKER_IMAGE,
  PNPM_VERSION,
  RUNTIME_DOCKER_IMAGE,
} from "../constants/build";
import {
  buildWebsiteContentSecurityPolicy,
  PERMISSIONS_POLICY,
} from "../constants/headers";
import { HSTS_MAX_AGE_SECONDS } from "../constants/security";

interface WebsiteStackProps extends StackProps {
  apiDomainName: string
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
            __dirname,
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
            __dirname,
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

    new BucketDeployment(
      this,
      "BucketDeployment",
      {
        destinationBucket: deployBucket,
        distribution: distribution,
        distributionPaths: ["/*"],
        sources: [
          Source.asset(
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
                      API_URL: `https://${props.apiDomainName}`,
                      GOOGLE_TAG_MANAGER_ID: props.googleTagManagerId,
                      HOST_NAME: `https://${props.websiteDomainName}`,
                      INDEXNOW_KEY: props.indexNowKey,
                      NODE_IMAGE: NODE_DOCKER_IMAGE,
                      PNPM_VERSION,
                      RUNTIME_IMAGE: RUNTIME_DOCKER_IMAGE,
                    },
                    file: "website/Dockerfile",
                  },
                ),
              },
            },
          ),
        ],
      },
    );
  }
}

export { WebsiteStack };

