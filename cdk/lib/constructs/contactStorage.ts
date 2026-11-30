import { Duration, RemovalPolicy } from "aws-cdk-lib";
import { AttributeType, BillingMode, Table } from "aws-cdk-lib/aws-dynamodb";
import {
  BlockPublicAccess,
  Bucket,
  BucketAccessControl,
} from "aws-cdk-lib/aws-s3";
import { type Construct } from "constructs";

import {
  CONTACT_MESSAGES_PARTITION_KEY,
  TTL_ATTRIBUTE,
} from "../constants/schema";
import { CONTACT_DATA_RETENTION_DAYS } from "../constants/security";

const createContactStorage = (scope: Construct) => {
  const contactMessagesAttachmentsBucket = new Bucket(
    scope,
    "ContactMessagesAttachmentsBucket",
    {
      accessControl: BucketAccessControl.PRIVATE,
      blockPublicAccess: BlockPublicAccess.BLOCK_ALL,
      enforceSSL: true,
      lifecycleRules: [
        {
          abortIncompleteMultipartUploadAfter: Duration.days(1),
          expiration: Duration.days(CONTACT_DATA_RETENTION_DAYS),
        },
      ],
      removalPolicy: RemovalPolicy.RETAIN,
    },
  );

  const contactMessagesTable = new Table(
    scope,
    "ContactMessagesTable",
    {
      billingMode: BillingMode.PAY_PER_REQUEST,
      deletionProtection: true,
      partitionKey: {
        name: CONTACT_MESSAGES_PARTITION_KEY,
        type: AttributeType.STRING,
      },
      removalPolicy: RemovalPolicy.RETAIN,
      timeToLiveAttribute: TTL_ATTRIBUTE,
    },
  );

  return {
    contactMessagesAttachmentsBucket,
    contactMessagesTable,
  };
};

export { createContactStorage };
