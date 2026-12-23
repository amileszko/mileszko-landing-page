import { type DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocument } from "@aws-sdk/lib-dynamodb";

const createDynamoDbDocument = (
  client: DynamoDBClient,
): DynamoDBDocument => DynamoDBDocument.from(
  client,
  {
    marshallOptions: {
      removeUndefinedValues: true,
    },
  },
);

export { createDynamoDbDocument };
