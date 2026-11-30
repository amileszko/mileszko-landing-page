import { Stack, type StackProps } from "aws-cdk-lib";
import {
  CaaRecord,
  CaaTag,
  CnameRecord,
  type IHostedZone,
  MxRecord,
  PublicHostedZone,
  TxtRecord,
} from "aws-cdk-lib/aws-route53";
import { EmailIdentity, Identity } from "aws-cdk-lib/aws-ses";
import { type Construct } from "constructs";

import {
  buildBusinessDmarcRecord,
  buildRootDmarcRecord,
  ICLOUD_SPF_RECORD,
  SES_SPF_RECORD,
} from "../constants/emailPolicy";

interface PublicInfrastructureStackProps extends StackProps {
  businessMailDomainName: string
  customMailFromSubdomain: string
  rootDomainName: string
}

class PublicInfrastructureStack extends Stack {
  public readonly hostedZone: IHostedZone;

  constructor(
    scope: Construct,
    id: string,
    props: PublicInfrastructureStackProps,
  ) {
    super(
      scope,
      id,
      {
        ...props,
        terminationProtection: true,
      },
    );

    this.hostedZone = new PublicHostedZone(
      this,
      "PublicHostedZone",
      { zoneName: props.rootDomainName },
    );

    const businessMailIdentity = new EmailIdentity(
      this,
      "BusinessEmailIdentity",
      {
        identity: Identity.domain(props.businessMailDomainName),
        mailFromDomain: `${props.customMailFromSubdomain}.${props.businessMailDomainName}`,
      },
    );

    for (const [index, record] of businessMailIdentity.dkimRecords.entries()) {
      new CnameRecord(
        this,
        `BusinessDkimRecord${index}`,
        {
          domainName: record.value,
          recordName: `${record.name}.`,
          zone: this.hostedZone,
        },
      );
    }

    new MxRecord(
      this,
      "BusinessInboundMxRecord",
      {
        recordName: props.businessMailDomainName,
        values: [
          {
            hostName: `inbound-smtp.${this.region}.amazonaws.com.`,
            priority: 10,
          },
        ],
        zone: this.hostedZone,
      },
    );

    new TxtRecord(
      this,
      "BusinessSpfRecord",
      {
        recordName: props.businessMailDomainName,
        values: [SES_SPF_RECORD],
        zone: this.hostedZone,
      },
    );

    new MxRecord(
      this,
      "BusinessMailFromMxRecord",
      {
        recordName: `${props.customMailFromSubdomain}.${props.businessMailDomainName}`,
        values: [
          {
            hostName: `feedback-smtp.${this.region}.amazonses.com.`,
            priority: 10,
          },
        ],
        zone: this.hostedZone,
      },
    );

    new TxtRecord(
      this,
      "BusinessMailFromSpfRecord",
      {
        recordName: `${props.customMailFromSubdomain}.${props.businessMailDomainName}`,
        values: [SES_SPF_RECORD],
        zone: this.hostedZone,
      },
    );

    new TxtRecord(
      this,
      "BusinessDmarcRecord",
      {
        recordName: `_dmarc.${props.businessMailDomainName}`,
        values: [
          buildBusinessDmarcRecord(props.businessMailDomainName),
        ],
        zone: this.hostedZone,
      },
    );

    new TxtRecord(
      this,
      "DmarcRecord",
      {
        recordName: `_dmarc.${props.rootDomainName}`,
        values: [
          buildRootDmarcRecord(props.businessMailDomainName),
        ],
        zone: this.hostedZone,
      },
    );

    new TxtRecord(
      this,
      "SpfRecord",
      {
        values: [ICLOUD_SPF_RECORD],
        zone: this.hostedZone,
      },
    );

    new CaaRecord(
      this,
      "CaaRecord",
      {
        values: [
          {
            flag: 0,
            tag: CaaTag.ISSUE,
            value: "amazon.com",
          },
        ],
        zone: this.hostedZone,
      },
    );
  }
}

export { PublicInfrastructureStack };
