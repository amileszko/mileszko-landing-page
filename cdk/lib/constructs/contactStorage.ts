import { TTL_ATTRIBUTE } from "@mileszko-landing-page/shared-contract";
import {
  CONTACT_MESSAGES_PARTITION_KEY,
  CONTACT_RETENTION_DAYS,
} from "@mileszko-landing-page/website-contract";
import { Duration, RemovalPolicy, Validations } from "aws-cdk-lib";
import { AttributeType, BillingMode, Table } from "aws-cdk-lib/aws-dynamodb";
import {
  BlockPublicAccess,
  Bucket,
  BucketAccessControl,
} from "aws-cdk-lib/aws-s3";
import { type Construct } from "constructs";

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
          expiration: Duration.days(CONTACT_RETENTION_DAYS),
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
      pointInTimeRecoverySpecification: {
        pointInTimeRecoveryEnabled: true,
      },
      removalPolicy: RemovalPolicy.RETAIN,
      timeToLiveAttribute: TTL_ATTRIBUTE,
    },
  );

  Validations.of(contactMessagesAttachmentsBucket)
    .acknowledge({
      id: "AwsSolutions-S1",
      reason:
        "Contact attachments are private, short-retention and served only via presigned URLs; S3 access logs are not required.",
    });

  return {
    contactMessagesAttachmentsBucket,
    contactMessagesTable,
  };
};
export { createContactStorage };
