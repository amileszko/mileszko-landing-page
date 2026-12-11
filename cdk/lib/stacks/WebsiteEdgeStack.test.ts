import { Template } from "aws-cdk-lib/assertions";
import { describe, expect, it } from "vitest";

import {
  createPublicInfrastructure,
  createTestApp,
  createWebsiteEdge,
} from "../testing/stackFixtures";

interface CloudFormationResource {
  Properties: Record<string, unknown>
  Type: string
}

interface TemplateJson {
  Resources: Record<string, CloudFormationResource>
}

const renderTemplate = (stack: ReturnType<typeof createWebsiteEdge>) =>
  Template.fromStack(stack)
    .toJSON() as unknown as TemplateJson;

const certificatesOf = (
  template: TemplateJson,
): CloudFormationResource[] =>
  Object.values(template.Resources)
    .filter(resource =>
      resource.Type === "AWS::CertificateManager::Certificate");

describe(
  "WebsiteEdgeStack",
  () => {
    const app = createTestApp();
    const infrastructure = createPublicInfrastructure(app);
    const template = renderTemplate(createWebsiteEdge(
      app,
      infrastructure.hostedZone,
    ));
    const [certificate] = certificatesOf(template);

    it(
      "issues one DNS-validated certificate for website, www and admin",
      () => {
        expect(certificate.Properties)
          .toMatchObject({
            DomainName: "mileszko.pl",
            SubjectAlternativeNames: [
              "www.mileszko.pl",
              "admin.mileszko.pl",
            ],
            ValidationMethod: "DNS",
          });
      },
    );

    it(
      "binds DNS validation to every certificate name",
      () => {
        const options = certificate.Properties.DomainValidationOptions as {
          DomainName: string
        }[];

        expect(options.map(option => option.DomainName))
          .toEqual([
            "mileszko.pl",
            "www.mileszko.pl",
            "admin.mileszko.pl",
          ]);
      },
    );
  },
);
