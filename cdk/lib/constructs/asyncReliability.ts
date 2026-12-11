import { Duration, Validations } from "aws-cdk-lib";
import {
  Alarm,
  ComparisonOperator,
  TreatMissingData,
} from "aws-cdk-lib/aws-cloudwatch";
import { SnsAction } from "aws-cdk-lib/aws-cloudwatch-actions";
import { type Function } from "aws-cdk-lib/aws-lambda";
import { SqsDestination } from "aws-cdk-lib/aws-lambda-destinations";
import { type Topic } from "aws-cdk-lib/aws-sns";
import { Queue, QueueEncryption } from "aws-cdk-lib/aws-sqs";
import { type Construct } from "constructs";

const DLQ_RETENTION = Duration.days(14);

const createAsyncReliability = (
  scope: Construct,
  props: {
    alarmTopic: Topic
    handlers: {
      contactMessageDeliveredEmailHandler: Function
      contactMessageNotificationEmailHandler: Function
      inboundEmailProcessor: Function
    }
  },
) => {
  const alarmAction = new SnsAction(props.alarmTopic);
  const deadLetterQueues = [
    {
      handler: props.handlers.contactMessageDeliveredEmailHandler,
      id: "DeliveredEmailDlq",
    },
    {
      handler: props.handlers.contactMessageNotificationEmailHandler,
      id: "NotificationEmailDlq",
    },
    {
      handler: props.handlers.inboundEmailProcessor,
      id: "InboundEmailProcessorDlq",
    },
  ].map(({ handler, id }) => {
    const queue = new Queue(
      scope,
      id,
      {
        encryption: QueueEncryption.KMS_MANAGED,
        enforceSSL: true,
        retentionPeriod: DLQ_RETENTION,
      },
    );

    handler.configureAsyncInvoke({
      onFailure: new SqsDestination(queue),
      retryAttempts: 2,
    });

    Validations.of(queue)
      .acknowledge({
        id: "AwsSolutions-SQS3",
        reason:
          "This queue is the terminal dead-letter queue; it intentionally has no further DLQ.",
      });

    const alarm = new Alarm(
      scope,
      `${id}NotEmptyAlarm`,
      {
        alarmDescription: `${id} has failed messages.`,
        comparisonOperator:
          ComparisonOperator.GREATER_THAN_THRESHOLD,
        evaluationPeriods: 1,
        metric: queue.metricApproximateNumberOfMessagesVisible({
          period: Duration.minutes(5),
          statistic: "Maximum",
        }),
        threshold: 0,
        treatMissingData: TreatMissingData.NOT_BREACHING,
      },
    );

    alarm.addAlarmAction(alarmAction);

    return {
      alarm,
      queue,
    };
  });

  return { deadLetterQueues };
};

export { createAsyncReliability };
