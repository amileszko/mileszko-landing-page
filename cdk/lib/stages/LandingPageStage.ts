import { Stack, type StageProps } from "aws-cdk-lib";
import { Stage } from "aws-cdk-lib";
import { type Construct } from "constructs";

import { AdminWebsiteStack } from "../stacks/AdminWebsiteStack";
import { ApiStack } from "../stacks/ApiStack";
import { PublicInfrastructureStack } from "../stacks/PublicInfrastructureStack";
import { WebsiteEdgeStack } from "../stacks/WebsiteEdgeStack";
import { WebsiteStack } from "../stacks/WebsiteStack";
import { type StageAssets } from "../types/assets";

interface LandingPageStageProps extends StageProps {
  adminApiDomainName: string
  adminInboxReplyEmail: string
  adminReceiptRuleSetName: string
  adminUserPoolDomainPrefix: string
  adminUserPoolName: string
  adminWebsiteDomainName: string
  apiDomainName: string
  apiStageName: string
  assets: StageAssets
  businessMailboxes: string[]
  businessMailDomainName: string
  contactEmail: string
  contactName: string
  customMailFromSubdomain: string
  googleTagManagerId: string
  indexNowKey: string
  notificationRecipientEmail: string
  notificationSenderEmail: string
  notificationSenderName: string
  rootDomainName: string
  websiteDomainName: string
}

class LandingPageStage extends Stage {
  constructor(
    scope: Construct,
    id: string,
    props: LandingPageStageProps,
  ) {
    super(
      scope,
      id,
      props,
    );

    const publicInfrastructureStack = new PublicInfrastructureStack(
      this,
      "PublicInfrastructureStack",
      {
        businessMailDomainName: props.businessMailDomainName,
        customMailFromSubdomain: props.customMailFromSubdomain,
        rootDomainName: props.rootDomainName,
      },
    );

    new ApiStack(
      this,
      "ApiStack",
      {
        adminApiDomainName: props.adminApiDomainName,
        adminInboxReplyEmail: props.adminInboxReplyEmail,
        adminReceiptRuleSetName: props.adminReceiptRuleSetName,
        adminUserPoolDomainPrefix: props.adminUserPoolDomainPrefix,
        adminUserPoolName: props.adminUserPoolName,
        adminWebsiteDomainName: props.adminWebsiteDomainName,
        apiDomainName: props.apiDomainName,
        apiStageName: props.apiStageName,
        assets: props.assets.api,
        businessMailboxes: props.businessMailboxes,
        businessMailDomainName: props.businessMailDomainName,
        contactEmail: props.contactEmail,
        contactName: props.contactName,
        hostedZone: publicInfrastructureStack.hostedZone,
        notificationRecipientEmail: props.notificationRecipientEmail,
        notificationSenderEmail: props.notificationSenderEmail,
        notificationSenderName: props.notificationSenderName,
        websiteDomainName: props.websiteDomainName,
      },
    );

    const environment = {
      account: props.env?.account ?? Stack.of(scope).account,
      region: props.env?.region ?? Stack.of(scope).region,
    };

    const websiteEdgeStack = new WebsiteEdgeStack(
      this,
      "WebsiteEdgeStack",
      {
        adminWebsiteDomainName: props.adminWebsiteDomainName,
        crossRegionReferences: true,
        env: {
          account: environment.account,
          region: "us-east-1",
        },
        hostedZone: publicInfrastructureStack.hostedZone,
        websiteDomainName: props.websiteDomainName,
      },
    );

    new AdminWebsiteStack(
      this,
      "AdminWebsiteStack",
      {
        adminApiDomainName: props.adminApiDomainName,
        adminWebsiteDomainName: props.adminWebsiteDomainName,
        assets: props.assets.adminWebsite,
        certificate: websiteEdgeStack.certificate,
        crossRegionReferences: true,
        env: environment,
        hostedZone: publicInfrastructureStack.hostedZone,
        websiteDomainName: props.websiteDomainName,
      },
    );

    new WebsiteStack(
      this,
      "WebsiteStack",
      {
        apiDomainName: props.apiDomainName,
        assets: props.assets.website,
        certificate: websiteEdgeStack.certificate,
        crossRegionReferences: true,
        env: environment,
        googleTagManagerId: props.googleTagManagerId,
        hostedZone: publicInfrastructureStack.hostedZone,
        indexNowKey: props.indexNowKey,
        websiteDomainName: props.websiteDomainName,
      },
    );
  }
}

export { LandingPageStage };
