import { Duration, RemovalPolicy, Stack } from "aws-cdk-lib";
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

import {
  INBOUND_ATTACHMENTS_PREFIX,
  INBOUND_EMAIL_PREFIX,
  INBOUND_EMAIL_RETENTION_DAYS,
  MAILBOX_INDEX_NAME,
} from "../constants/inboundEmail";
import {
  INBOUND_EMAILS_PARTITION_KEY,
  INBOX_MAILBOX_ATTRIBUTE,
  RECEIVED_AT_ATTRIBUTE,
  TTL_ATTRIBUTE,
} from "../constants/schema";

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

  return {
    encryptionKey,
    inboundEmailBucket,
    inboundEmailsTable,
  };
};

export { createInboundEmailStorage };
