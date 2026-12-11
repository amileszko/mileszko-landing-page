import { RemovalPolicy, Stack, Validations } from "aws-cdk-lib";
import { PolicyStatement, ServicePrincipal } from "aws-cdk-lib/aws-iam";
import { Key } from "aws-cdk-lib/aws-kms";
import {
  ConfigurationSet,
  ConfigurationSetTlsPolicy,
} from "aws-cdk-lib/aws-ses";
import { Topic } from "aws-cdk-lib/aws-sns";
import { EmailSubscription } from "aws-cdk-lib/aws-sns-subscriptions";
import { type Construct } from "constructs";

const createContactMessaging = (
  scope: Construct,
  props: {
    notificationRecipientEmail: string
  },
) => {
  const contactMessagesKey = new Key(
    scope,
    "ContactMessagesKey",
    {
      enableKeyRotation: true,
      removalPolicy: RemovalPolicy.RETAIN,
    },
  );

  const contactMessagesTopic = new Topic(
    scope,
    "ContactMessagesTopic",
    {
      enforceSSL: true,
      masterKey: contactMessagesKey,
    },
  );

  contactMessagesKey.addToResourcePolicy(
    new PolicyStatement({
      actions: [
        "kms:Decrypt",
        "kms:GenerateDataKey*",
      ],
      conditions: {
        StringEquals: {
          "kms:ViaService": `sns.${Stack.of(scope).region}.amazonaws.com`,
        },
      },
      principals: [new ServicePrincipal("sns.amazonaws.com")],
      resources: ["*"],
    }),
  );

  const contactEmailConfigurationSet = new ConfigurationSet(
    scope,
    "ContactEmailConfigurationSet",
    {
      reputationMetrics: true,
      sendingEnabled: true,
      tlsPolicy: ConfigurationSetTlsPolicy.REQUIRE,
    },
  );

  const alarmTopic = new Topic(
    scope,
    "AlarmTopic",
    {
      displayName: "Contact API alarms",
      enforceSSL: true,
    },
  );

  alarmTopic.addSubscription(
    new EmailSubscription(props.notificationRecipientEmail),
  );

  Validations.of(contactMessagesKey)
    .acknowledge({
      id: "AwsSolutions-IAM5",
      reason:
        "KMS key policies use Resource:* by design; access is constrained by key policy principals and via-service conditions.",
    });

  return {
    alarmTopic,
    contactEmailConfigurationSet,
    contactMessagesKey,
    contactMessagesTopic,
  };
};

export { createContactMessaging };
