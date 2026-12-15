import {
  CONTACT_MESSAGES_PATH,
  type ContactMessageResponse,
  ContactMessageResponseSchema,
  type ContactMessageSubmitInput,
} from "@mileszko-landing-page/contact";
import { useMutation } from "@tanstack/react-query";

import { publicEnv } from "../../config/publicEnv";

const httpResponseError = (response: Response): Error =>
  Object.assign(
    new Error(`Request failed with status ${response.status}.`),
    { status: response.status },
  );

const buildContactMessagesUrl = (apiUrl: string): string =>
  `${apiUrl.replace(/\/+$/u, "")}${CONTACT_MESSAGES_PATH}`;

const serializeContactMessageFormData = (
  body?: ContactMessageSubmitInput,
): FormData => {
  const formData = new FormData();

  if (!body) {
    return formData;
  }

  for (const [
    name,
    value,
  ] of Object.entries(body)) {
    if (value === undefined) {
      continue;
    }

    if (name === "attachments" && Array.isArray(value)) {
      for (const attachment of value) {
        if (attachment instanceof File) {
          formData.append(
            name,
            attachment,
          );
        }
      }

      continue;
    }

    formData.append(
      name,
      String(value),
    );
  }

  return formData;
};

interface PostContactMessageOptions {
  apiUrl?: string
  bodySerializer?: typeof serializeContactMessageFormData
}

const postContactMessage = async (
  body: ContactMessageSubmitInput,
  {
    apiUrl = publicEnv.apiUrl,
    bodySerializer = serializeContactMessageFormData,
  }: PostContactMessageOptions = {},
): Promise<ContactMessageResponse> => {
  const response = await fetch(
    buildContactMessagesUrl(apiUrl),
    {
      body: bodySerializer(body),
      method: "POST",
    },
  );

  if (!response.ok) {
    throw httpResponseError(response);
  }

  return ContactMessageResponseSchema.parse(await response.json());
};

const useSendContactMessageMutation = () => useMutation({
  mutationFn: (variables: {
    body: ContactMessageSubmitInput
    bodySerializer: typeof serializeContactMessageFormData
  }): Promise<ContactMessageResponse> => postContactMessage(
    variables.body,
    { bodySerializer: variables.bodySerializer },
  ),
});

export {
  buildContactMessagesUrl,
  postContactMessage,
  serializeContactMessageFormData,
  useSendContactMessageMutation,
};
