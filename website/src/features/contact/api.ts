import { type paths } from "@mileszko-landing-page/api/types";
import createFetchClient from "openapi-fetch";
import createClient from "openapi-react-query";

const fetchClient = createFetchClient<paths>({
  baseUrl:
    import.meta.env.VITE_API_URL,
});

const $api = createClient(fetchClient);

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
  return $api.useMutation(
    "post",
    "/contact/messages",
  );
};

export { serializeContactMessageFormData, useSendContactMessageMutation };
