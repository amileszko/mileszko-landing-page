import { Duration, RemovalPolicy, type StackProps } from "aws-cdk-lib";
import { Stack } from "aws-cdk-lib";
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
import { Bucket, BucketAccessControl } from "aws-cdk-lib/aws-s3";
import { BucketDeployment, Source } from "aws-cdk-lib/aws-s3-deployment";
import { type Construct } from "constructs";

import {
  buildAdminContentSecurityPolicy,
  CACHE_CONTROL_NO_STORE,
  PERMISSIONS_POLICY,
  X_ROBOTS_TAG,
} from "../constants/headers";
import {
  ADMIN_CONFIG_PATH,
  ADMIN_MESSAGE_PATH,
  ADMIN_MESSAGE_REPLY_PATH,
  ADMIN_MESSAGES_PATH,
} from "../constants/routes";
import { HSTS_MAX_AGE_SECONDS } from "../constants/security";

interface AdminWebsiteStackProps extends StackProps {
  adminApiDomainName: string
  adminWebsiteDomainName: string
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

    new BucketDeployment(
      this,
      "BucketDeployment",
      {
        destinationBucket: deployBucket,
        distribution: distribution,
        distributionPaths: ["/*"],
        sources: [
          Source.asset("../admin"),
          Source.data(
            "config.js",
            `globalThis.ADMIN_CONFIG = ${JSON.stringify({
              apiBase: `https://${props.adminApiDomainName}`,
              routes: {
                config: ADMIN_CONFIG_PATH,
                message: ADMIN_MESSAGE_PATH,
                messages: ADMIN_MESSAGES_PATH,
                reply: ADMIN_MESSAGE_REPLY_PATH,
              },
              websiteOrigin: `https://${props.websiteDomainName}`,
            })};\n`,
          ),
        ],
      },
    );
  }
}

export { AdminWebsiteStack };
