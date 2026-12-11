import { type Code } from "aws-cdk-lib/aws-lambda";
import { type ISource } from "aws-cdk-lib/aws-s3-deployment";
import { type OpenAPIObject } from "openapi3-ts/oas30";

interface AdminWebsiteAssets {
  deploySources: ISource[]
}

interface ApiAssets {
  apiDefinition: OpenAPIObject
  codes: {
    adminInboxHandler: Code
    contactMessageDeliveredEmailHandler: Code
    contactMessageHandler: Code
    contactMessageNotificationEmailHandler: Code
    inboundEmailProcessor: Code
  }
}

interface StageAssets {
  adminWebsite: AdminWebsiteAssets
  api: ApiAssets
  website: WebsiteAssets
}

interface WebsiteAssets {
  deploySource: ISource
}

export {
  type AdminWebsiteAssets,
  type ApiAssets,
  type StageAssets,
  type WebsiteAssets,
};
