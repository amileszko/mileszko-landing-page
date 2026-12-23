import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { S3Client } from "@aws-sdk/client-s3";
import { SNSClient } from "@aws-sdk/client-sns";

import { createDynamoDbDocument } from "../../../../shared/dynamoDb";
import { createLazyHandler, requireEnv } from "../../../../shared/lambda";
import { createContactMessageHandler } from "./processContactMessage";

const handler = createLazyHandler(() => {
  const region = requireEnv("AWS_REGION");

  return createContactMessageHandler({
    config: {
      contactEmail: requireEnv("CONTACT_EMAIL"),
      dynamoDbTableName: requireEnv("DYNAMODB_TABLE_NAME"),
      inboundEmailTableName: requireEnv("INBOUND_EMAIL_TABLE_NAME"),
      s3BucketName: requireEnv("S3_BUCKET_NAME"),
      snsTopicArn: requireEnv("SNS_TOPIC_ARN"),
      websiteUrl: requireEnv("WEBSITE_URL"),
    },
    ddb: createDynamoDbDocument(new DynamoDBClient({ region })),
    s3: new S3Client({ region }),
    sns: new SNSClient({ region }),
  });
});

export { handler };
