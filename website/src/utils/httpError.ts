const getHttpStatus = (error: unknown): number | undefined => {
  if (error instanceof Response) {
    return error.status;
  }

  if (error && typeof error === "object") {
    const record = error as {
      response?: { status?: unknown }
      status?: unknown
    };
    const status = record.response?.status ?? record.status;

    if (typeof status === "number") {
      return status;
    }
  }

  return undefined;
};

type SubmissionErrorKey =
  | "errorBadRequest" |
  "errorOffline" |
  "errorRateLimited" |
  "errorServer" |
  "errorTooLarge";

const resolveSubmissionErrorKey = (
  status: number | undefined,
): SubmissionErrorKey => {
  if (status === undefined) {
    return "errorOffline";
  }

  if (status === 413) {
    return "errorTooLarge";
  }

  if (status === 429) {
    return "errorRateLimited";
  }

  if (status >= 500) {
    return "errorServer";
  }

  return "errorBadRequest";
};

export { getHttpStatus, resolveSubmissionErrorKey, type SubmissionErrorKey };
