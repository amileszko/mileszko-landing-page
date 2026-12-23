import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { KMSClient } from "@aws-sdk/client-kms";
import { S3Client } from "@aws-sdk/client-s3";

import { createDynamoDbDocument } from "../../../../shared/dynamoDb";
import { createLazyHandler, requireEnv } from "../../../../shared/lambda";
import { createInboundEmailProcessor } from "./processInboundEmail";

const handler = createLazyHandler(() => {
  const region = requireEnv("AWS_REGION");

  return createInboundEmailProcessor({
    config: {
      bucketName: requireEnv("INBOUND_EMAIL_BUCKET_NAME"),
      tableName: requireEnv("INBOUND_EMAIL_TABLE_NAME"),
    },
    ddb: createDynamoDbDocument(new DynamoDBClient({ region })),
    kms: new KMSClient({ region }),
    s3: new S3Client({ region }),
  });
});

export { handler };
