import {
  INBOUND_ATTACHMENTS_PREFIX,
  INBOUND_EMAIL_PREFIX,
  INBOUND_EMAIL_RETENTION_DAYS,
  INBOUND_EMAILS_PARTITION_KEY,
  INBOX_MAILBOX_ATTRIBUTE,
  MAILBOX_INDEX_NAME,
  RECEIVED_AT_ATTRIBUTE,
} from "@mileszko-landing-page/admin-contract";
import { TTL_ATTRIBUTE } from "@mileszko-landing-page/shared-contract";
import { Duration, RemovalPolicy, Stack, Validations } from "aws-cdk-lib";
import {
  AttributeType,
  BillingMode,
  ProjectionType,
  Table,
} from "aws-cdk-lib/aws-dynamodb";
import { PolicyStatement, ServicePrincipal } from "aws-cdk-lib/aws-iam";
import { Key } from "aws-cdk-lib/aws-kms";
import {
  BlockPublicAccess,
  Bucket,
  BucketEncryption,
} from "aws-cdk-lib/aws-s3";
import { type Construct } from "constructs";

const createInboundEmailStorage = (scope: Construct) => {
  const encryptionKey = new Key(
    scope,
    "InboundEmailKey",
    {
      enableKeyRotation: true,
      removalPolicy: RemovalPolicy.RETAIN,
    },
  );

  encryptionKey.addToResourcePolicy(
    new PolicyStatement({
      actions: [
        "kms:Encrypt",
        "kms:GenerateDataKey",
      ],
      conditions: {
        StringEquals: {
          "aws:SourceAccount": Stack.of(scope).account,
        },
      },
      principals: [new ServicePrincipal("ses.amazonaws.com")],
      resources: ["*"],
    }),
  );

  const inboundEmailBucket = new Bucket(
    scope,
    "InboundEmailBucket",
    {
      blockPublicAccess: BlockPublicAccess.BLOCK_ALL,
      encryption: BucketEncryption.KMS,
      encryptionKey,
      enforceSSL: true,
      lifecycleRules: [
        {
          expiration: Duration.days(INBOUND_EMAIL_RETENTION_DAYS),
          prefix: INBOUND_EMAIL_PREFIX,
        },
        {
          expiration: Duration.days(INBOUND_EMAIL_RETENTION_DAYS),
          prefix: INBOUND_ATTACHMENTS_PREFIX,
        },
      ],
      removalPolicy: RemovalPolicy.RETAIN,
    },
  );

  const inboundEmailsTable = new Table(
    scope,
    "InboundEmailsTable",
    {
      billingMode: BillingMode.PAY_PER_REQUEST,
      deletionProtection: true,
      partitionKey: {
        name: INBOUND_EMAILS_PARTITION_KEY,
        type: AttributeType.STRING,
      },
      pointInTimeRecoverySpecification: {
        pointInTimeRecoveryEnabled: true,
      },
      removalPolicy: RemovalPolicy.RETAIN,
      timeToLiveAttribute: TTL_ATTRIBUTE,
    },
  );

  inboundEmailsTable.addGlobalSecondaryIndex({
    indexName: MAILBOX_INDEX_NAME,
    partitionKey: {
      name: INBOX_MAILBOX_ATTRIBUTE,
      type: AttributeType.STRING,
    },
    projectionType: ProjectionType.ALL,
    sortKey: {
      name: RECEIVED_AT_ATTRIBUTE,
      type: AttributeType.STRING,
    },
  });

  Validations.of(inboundEmailBucket)
    .acknowledge({
      id: "AwsSolutions-S1",
      reason:
        "Inbound mail is private, retained for one year and accessed only by authorized Lambda roles; S3 access logs are not required.",
    });
  Validations.of(encryptionKey)
    .acknowledge({
      id: "AwsSolutions-IAM5",
      reason:
        "KMS key policies use Resource:* by design; access is constrained by key policy principals and via-service conditions.",
    });

  return {
    encryptionKey,
    inboundEmailBucket,
    inboundEmailsTable,
  };
};

export { createInboundEmailStorage };
