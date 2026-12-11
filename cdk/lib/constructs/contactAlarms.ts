import { Duration } from "aws-cdk-lib";
import { type SpecRestApi } from "aws-cdk-lib/aws-apigateway";
import {
  Alarm,
  ComparisonOperator,
  Metric,
  TreatMissingData,
} from "aws-cdk-lib/aws-cloudwatch";
import { SnsAction } from "aws-cdk-lib/aws-cloudwatch-actions";
import { type Function } from "aws-cdk-lib/aws-lambda";
import { type ConfigurationSet } from "aws-cdk-lib/aws-ses";
import { type Topic } from "aws-cdk-lib/aws-sns";
import { type Construct } from "constructs";

import {
  SES_BOUNCE_RATE_THRESHOLD,
  SES_COMPLAINT_RATE_THRESHOLD,
} from "../constants/security";

const createContactAlarms = (
  scope: Construct,
  props: {
    adminInboxHandler: Function
    alarmTopic: Topic
    api: SpecRestApi
    contactEmailConfigurationSet: ConfigurationSet
    contactMessageDeliveredEmailHandler: Function
    contactMessageHandler: Function
    contactMessageNotificationEmailHandler: Function
    inboundEmailProcessor: Function
  },
) => {
  const alarmAction = new SnsAction(props.alarmTopic);

  const contactHandlerErrorsAlarm = new Alarm(
    scope,
    "ContactHandlerErrorsAlarm",
    {
      alarmDescription: "Contact message handler is returning errors.",
      comparisonOperator:
        ComparisonOperator.GREATER_THAN_OR_EQUAL_TO_THRESHOLD,
      evaluationPeriods: 1,
      metric: props.contactMessageHandler.metricErrors({
        period: Duration.minutes(5),
        statistic: "Sum",
      }),
      threshold: 1,
      treatMissingData: TreatMissingData.NOT_BREACHING,
    },
  );

  contactHandlerErrorsAlarm.addAlarmAction(alarmAction);

  const contactHandlerThrottlesAlarm = new Alarm(
    scope,
    "ContactHandlerThrottlesAlarm",
    {
      alarmDescription: "Contact message handler is being throttled.",
      comparisonOperator:
        ComparisonOperator.GREATER_THAN_OR_EQUAL_TO_THRESHOLD,
      evaluationPeriods: 1,
      metric: props.contactMessageHandler.metricThrottles({
        period: Duration.minutes(5),
        statistic: "Sum",
      }),
      threshold: 1,
      treatMissingData: TreatMissingData.NOT_BREACHING,
    },
  );

  contactHandlerThrottlesAlarm.addAlarmAction(alarmAction);

  const contactApiServerErrorsAlarm = new Alarm(
    scope,
    "ContactApiServerErrorsAlarm",
    {
      alarmDescription: "Contact API is returning server errors.",
      comparisonOperator:
        ComparisonOperator.GREATER_THAN_OR_EQUAL_TO_THRESHOLD,
      evaluationPeriods: 1,
      metric: props.api.metricServerError({
        period: Duration.minutes(5),
        statistic: "Sum",
      }),
      threshold: 1,
      treatMissingData: TreatMissingData.NOT_BREACHING,
    },
  );

  contactApiServerErrorsAlarm.addAlarmAction(alarmAction);

  const sesBounceRateAlarm = new Alarm(
    scope,
    "SesBounceRateAlarm",
    {
      alarmDescription: `SES bounce rate is above ${SES_BOUNCE_RATE_THRESHOLD * 100}%.`,
      comparisonOperator: ComparisonOperator.GREATER_THAN_THRESHOLD,
      evaluationPeriods: 1,
      metric: new Metric({
        dimensionsMap: {
          ConfigurationSet:
            props.contactEmailConfigurationSet.configurationSetName,
        },
        metricName: "Reputation.BounceRate",
        namespace: "AWS/SES",
        period: Duration.minutes(5),
        statistic: "Average",
      }),
      threshold: SES_BOUNCE_RATE_THRESHOLD,
      treatMissingData: TreatMissingData.NOT_BREACHING,
    },
  );

  sesBounceRateAlarm.addAlarmAction(alarmAction);

  const sesComplaintRateAlarm = new Alarm(
    scope,
    "SesComplaintRateAlarm",
    {
      alarmDescription:
        `SES complaint rate is above ${SES_COMPLAINT_RATE_THRESHOLD * 100}%.`,
      comparisonOperator: ComparisonOperator.GREATER_THAN_THRESHOLD,
      evaluationPeriods: 1,
      metric: new Metric({
        dimensionsMap: {
          ConfigurationSet:
            props.contactEmailConfigurationSet.configurationSetName,
        },
        metricName: "Reputation.ComplaintRate",
        namespace: "AWS/SES",
        period: Duration.minutes(5),
        statistic: "Average",
      }),
      threshold: SES_COMPLAINT_RATE_THRESHOLD,
      treatMissingData: TreatMissingData.NOT_BREACHING,
    },
  );

  sesComplaintRateAlarm.addAlarmAction(alarmAction);

  const handlers: Record<string, Function> = {
    AdminInboxHandler: props.adminInboxHandler,
    ContactMessageDeliveredEmailHandler:
      props.contactMessageDeliveredEmailHandler,
    ContactMessageNotificationEmailHandler:
      props.contactMessageNotificationEmailHandler,
    InboundEmailProcessor: props.inboundEmailProcessor,
  };

  for (const [name, handler] of Object.entries(handlers)) {
    const errors = new Alarm(
      scope,
      `${name}ErrorsAlarm`,
      {
        alarmDescription: `${name} is returning errors.`,
        comparisonOperator:
          ComparisonOperator.GREATER_THAN_OR_EQUAL_TO_THRESHOLD,
        evaluationPeriods: 1,
        metric: handler.metricErrors({
          period: Duration.minutes(5),
          statistic: "Sum",
        }),
        threshold: 1,
        treatMissingData: TreatMissingData.NOT_BREACHING,
      },
    );
    const throttles = new Alarm(
      scope,
      `${name}ThrottlesAlarm`,
      {
        alarmDescription: `${name} is being throttled.`,
        comparisonOperator:
          ComparisonOperator.GREATER_THAN_OR_EQUAL_TO_THRESHOLD,
        evaluationPeriods: 1,
        metric: handler.metricThrottles({
          period: Duration.minutes(5),
          statistic: "Sum",
        }),
        threshold: 1,
        treatMissingData: TreatMissingData.NOT_BREACHING,
      },
    );

    errors.addAlarmAction(alarmAction);
    throttles.addAlarmAction(alarmAction);
  }
};

export { createContactAlarms };
