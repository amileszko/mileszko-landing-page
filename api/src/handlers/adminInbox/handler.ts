import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { S3Client } from "@aws-sdk/client-s3";
import { SESv2Client } from "@aws-sdk/client-sesv2";
import { DynamoDBDocument } from "@aws-sdk/lib-dynamodb";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { ATTACHMENT_URL_TTL_SECONDS } from "@mileszko-landing-page/contracts";

import { createLazyHandler, requireEnv } from "../shared/lambda";
import { createAdminInboxHandler } from "./processAdminInboxRequest";

const handler = createLazyHandler(() => {
  const region = requireEnv("AWS_REGION");
  const s3 = new S3Client({ region });

  return createAdminInboxHandler({
    config: {
      adminCorsOrigin: requireEnv("ADMIN_CORS_ORIGIN"),
      adminRedirectUri: requireEnv("ADMIN_REDIRECT_URI"),
      bucketName: requireEnv("INBOUND_EMAIL_BUCKET_NAME"),
      cognitoClientId: requireEnv("COGNITO_CLIENT_ID"),
      cognitoDomain: requireEnv("COGNITO_DOMAIN"),
      contactMessagesTableName: requireEnv("CONTACT_MESSAGES_TABLE_NAME"),
      mailDomain: requireEnv("MAIL_DOMAIN"),
      mailFromEmail: requireEnv("MAIL_FROM_EMAIL"),
      mailFromName: requireEnv("MAIL_FROM_NAME"),
      sesConfigurationSetName: requireEnv("SES_CONFIGURATION_SET_NAME"),
      tableName: requireEnv("INBOUND_EMAIL_TABLE_NAME"),
    },
    ddb: DynamoDBDocument.from(new DynamoDBClient({ region })),
    presign: command => getSignedUrl(
      s3,
      command,
      { expiresIn: ATTACHMENT_URL_TTL_SECONDS },
    ),
    s3,
    ses: new SESv2Client({ region }),
  });
});

export { handler };
