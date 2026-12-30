import {
  CooperationType,
  ReferralSource,
} from "@mileszko-landing-page/contact";
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import {
  buildContactMessagesUrl,
  postContactMessage,
  serializeContactMessageFormData,
} from "./api";

const validBody = {
  attachments: [],
  cooperation: CooperationType.MVP_APP,
  description: "Opis projektu.",
  email: "buyer@example.com",
  nda: "Tak",
  topic: "Nowy projekt",
};

const createResponse = (
  body: unknown,
  status = 200,
): Response => Response.json(
  body,
  {
    headers: { "Content-Type": "application/json" },
    status,
  },
);

const createFile = (name: string): File => new File(
  ["content"],
  name,
  { type: "application/pdf" },
);

describe(
  "buildContactMessagesUrl",
  () => {
    it(
      "builds a URL from an origin with or without trailing slashes",
      () => {
        expect(buildContactMessagesUrl("https://api.mileszko.pl"))
          .toBe("https://api.mileszko.pl/contact/messages");
        expect(buildContactMessagesUrl("https://api.mileszko.pl/"))
          .toBe("https://api.mileszko.pl/contact/messages");
        expect(buildContactMessagesUrl("https://api.mileszko.pl///"))
          .toBe("https://api.mileszko.pl/contact/messages");
      },
    );

    it(
      "preserves base path prefixes",
      () => {
        expect(buildContactMessagesUrl("https://api.mileszko.pl/v1"))
          .toBe("https://api.mileszko.pl/v1/contact/messages");
        expect(buildContactMessagesUrl("https://api.mileszko.pl/v1/"))
          .toBe("https://api.mileszko.pl/v1/contact/messages");
      },
    );
  },
);

describe(
  "serializeContactMessageFormData",
  () => {
    it(
      "serializes scalar fields and skips undefined values",
      () => {
        const formData = serializeContactMessageFormData({
          ...validBody,
          configuration: JSON.stringify({ t: "mvp" }),
          nda: "Tak",
          referralSource: ReferralSource.AI_ASSISTANT,
        });

        expect(formData.get("configuration"))
          .toBe("{\"t\":\"mvp\"}");
        expect(formData.get("cooperation"))
          .toBe(CooperationType.MVP_APP);
        expect(formData.get("description"))
          .toBe("Opis projektu.");
        expect(formData.get("email"))
          .toBe("buyer@example.com");
        expect(formData.get("nda"))
          .toBe("Tak");
        expect(formData.get("referralSource"))
          .toBe(ReferralSource.AI_ASSISTANT);
        expect(formData.get("topic"))
          .toBe("Nowy projekt");
        expect(formData.has("attachments"))
          .toBe(false);

        const withoutNda = serializeContactMessageFormData({
          attachments: [],
          cooperation: CooperationType.MVP_APP,
          email: "buyer@example.com",
        });

        expect(withoutNda.has("nda"))
          .toBe(false);
        expect(withoutNda.has("description"))
          .toBe(false);
        expect(withoutNda.has("configuration"))
          .toBe(false);
        expect(withoutNda.has("referralSource"))
          .toBe(false);
      },
    );

    it(
      "appends multiple files and ignores non-File attachment values",
      () => {
        const first = createFile("first.pdf");
        const second = createFile("second.pdf");
        const formData = serializeContactMessageFormData({
          ...validBody,
          attachments: [
            first,
            "not-a-file" as unknown as File,
            second,
          ],
        });

        expect(formData.getAll("attachments"))
          .toEqual([
            first,
            second,
          ]);
      },
    );

    it(
      "returns an empty form data when the body is missing",
      () => {
        const empty = serializeContactMessageFormData();

        expect(empty.has("email"))
          .toBe(false);
        expect(empty.get("attachments"))
          .toBeNull();
      },
    );
  },
);

describe(
  "postContactMessage",
  () => {
    type FetchMock = (
      input: string,
      init?: RequestInit,
    ) => Promise<Response>;
    const fetchMock = vi.fn<FetchMock>();

    beforeEach(
      () => {
        fetchMock.mockReset();
        vi.stubGlobal("fetch", fetchMock);
      },
    );

    afterEach(
      () => {
        vi.unstubAllGlobals();
      },
    );

    it(
      "posts serialized FormData and parses the response",
      async () => {
        fetchMock.mockResolvedValueOnce(
          createResponse({ messageDelivered: true }),
        );

        const result = await postContactMessage(
          validBody,
          { apiUrl: "https://api.example.com/v1/" },
        );

        expect(result)
          .toEqual({ messageDelivered: true });

        expect(fetchMock)
          .toHaveBeenCalledTimes(1);

        const [url, init] = fetchMock.mock.calls[0];

        expect(url)
          .toBe("https://api.example.com/v1/contact/messages");
        expect(init?.method)
          .toBe("POST");
        expect(init?.body)
          .toBeInstanceOf(FormData);

        const formData = init?.body as FormData;

        expect(formData.get("email"))
          .toBe("buyer@example.com");
        expect(formData.get("subject"))
          .toBeNull();
        expect(formData.get("topic"))
          .toBe("Nowy projekt");
      },
    );

    it(
      "throws an Error with the HTTP status on non-2xx responses",
      async () => {
        fetchMock.mockResolvedValueOnce(
          createResponse(
            { code: "INTERNAL_ERROR" },
            500,
          ),
        );

        const rejection = postContactMessage(validBody);

        await expect(rejection)
          .rejects.toMatchObject({
            message: "Request failed with status 500.",
            status: 500,
          });
        await expect(rejection)
          .rejects.toBeInstanceOf(Error);
      },
    );

    it(
      "rejects malformed successful payloads",
      async () => {
        fetchMock.mockResolvedValueOnce(
          createResponse({ messageDelivered: "yes" }),
        );

        await expect(postContactMessage(validBody))
          .rejects.toThrow();
      },
    );
  },
);
