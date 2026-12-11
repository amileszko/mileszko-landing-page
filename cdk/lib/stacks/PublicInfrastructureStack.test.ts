import { Template } from "aws-cdk-lib/assertions";
import { describe, expect, it } from "vitest";

import {
  createPublicInfrastructure,
  createTestApp,
} from "../testing/stackFixtures";

interface CloudFormationResource {
  Properties: Record<string, unknown>
  Type: string
}

interface TemplateJson {
  Resources: Record<string, CloudFormationResource>
}

const renderTemplate = (
  stack: ReturnType<typeof createPublicInfrastructure>,
) => Template.fromStack(stack)
  .toJSON() as unknown as TemplateJson;

const resourcesOfType = (
  template: TemplateJson,
  type: string,
): CloudFormationResource[] =>
  Object.values(template.Resources)
    .filter(resource => resource.Type === type);

describe(
  "PublicInfrastructureStack",
  () => {
    const template = renderTemplate(
      createPublicInfrastructure(createTestApp()),
    );

    it(
      "owns the root hosted zone",
      () => {
        const [zone] = resourcesOfType(
          template,
          "AWS::Route53::HostedZone",
        );

        expect(zone.Properties.Name)
          .toBe("mileszko.pl.");
      },
    );

    it(
      "creates the business SES domain identity with a custom MAIL FROM",
      () => {
        const [identity] = resourcesOfType(
          template,
          "AWS::SES::EmailIdentity",
        );

        expect(identity.Properties)
          .toMatchObject({
            EmailIdentity: "b2b.mileszko.pl",
            MailFromAttributes: {
              MailFromDomain: "bounce.b2b.mileszko.pl",
            },
          });
      },
    );

    it(
      "publishes all three DKIM CNAME records",
      () => {
        const cnameRecords = resourcesOfType(
          template,
          "AWS::Route53::RecordSet",
        )
          .filter(record => record.Properties.Type === "CNAME");

        expect(cnameRecords)
          .toHaveLength(3);
      },
    );

    it(
      "publishes inbound and feedback MX records",
      () => {
        const mxRecords = resourcesOfType(
          template,
          "AWS::Route53::RecordSet",
        )
          .filter(record => record.Properties.Type === "MX");

        expect(mxRecords)
          .toHaveLength(2);
        expect(JSON.stringify(mxRecords.map(record =>
          record.Properties.ResourceRecords)))
          .toContain("inbound-smtp.eu-central-1.amazonaws.com");
        expect(JSON.stringify(mxRecords.map(record =>
          record.Properties.ResourceRecords)))
          .toContain("feedback-smtp.eu-central-1.amazonses.com");
      },
    );

    it(
      "publishes SPF, DMARC and CAA records",
      () => {
        const records = resourcesOfType(
          template,
          "AWS::Route53::RecordSet",
        );
        const txtRecords = records.filter(record =>
          record.Properties.Type === "TXT");
        const serialized = JSON.stringify(txtRecords.map(record =>
          record.Properties.ResourceRecords));

        expect(txtRecords)
          .toHaveLength(5);
        expect(serialized)
          .toContain("v=spf1 include:amazonses.com -all");
        expect(serialized)
          .toContain("v=spf1 include:icloud.com ~all");
        expect(serialized)
          .toContain("p=quarantine");
        expect(serialized)
          .toContain("p=none");

        const caaRecords = records.filter(record =>
          record.Properties.Type === "CAA");

        expect(caaRecords)
          .toHaveLength(1);

        expect(
          caaRecords[0].Properties.ResourceRecords as string[],
        )
          .toContain("0 issue \"amazon.com\"");
      },
    );
  },
);
