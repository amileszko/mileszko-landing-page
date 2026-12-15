import { type paths } from "@mileszko-landing-page/api/types";
import { useMutation } from "@tanstack/react-query";
import createFetchClient from "openapi-fetch";

import { publicEnv } from "../../config/publicEnv";

const fetchClient = createFetchClient<paths>({
  baseUrl: publicEnv.apiUrl,
});

const httpResponseError = (response: Response): Error =>
  Object.assign(
    new Error(`Request failed with status ${response.status}.`),
    { status: response.status },
  );

const serializeContactMessageFormData = (body?: object): FormData => {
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

const useSendContactMessageMutation = () => {
  type ContactMessageBody = NonNullable<
    paths["/contact/messages"]["post"]["requestBody"]
  >["content"]["multipart/form-data"];

  return useMutation({
    mutationFn: async (variables: {
      body: ContactMessageBody
      bodySerializer: typeof serializeContactMessageFormData
    }) => {
      const result = await fetchClient.POST(
        "/contact/messages",
        variables,
      );

      if (!result.response.ok || result.error !== undefined) {
        throw httpResponseError(result.response);
      }

      return result.data;
    },
  });
};

export { serializeContactMessageFormData, useSendContactMessageMutation };
