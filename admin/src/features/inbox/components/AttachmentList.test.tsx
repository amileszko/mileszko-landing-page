import { renderToStaticMarkup } from "react-dom/server";
import {
  afterEach,
  beforeAll,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { initI18next } from "../../../i18n/config";
import { AttachmentList } from "./AttachmentList";

const attachments = [
  {
    filename: "cv.pdf",
    id: "0",
    url: "https://example.com/cv.pdf",
  },
];

describe(
  "AttachmentList",
  () => {
    beforeAll(async () => {
      await initI18next();
    });

    afterEach(() => {
      vi.unstubAllGlobals();
    });

    it(
      "renders safe attachment links for normal messages",
      () => {
        vi.stubGlobal("location", { protocol: "https:" });

        const html = renderToStaticMarkup(
          <AttachmentList
            attachments={attachments}
            isQuarantined={false}
          />,
        );

        expect(html)
          .toContain("href=\"https://example.com/cv.pdf\"");
        expect(html)
          .not.toContain("attachments-blocked-notice");
      },
    );

    it(
      "renders quarantined attachments as text with a blocked notice",
      () => {
        vi.stubGlobal("location", { protocol: "https:" });

        const html = renderToStaticMarkup(
          <AttachmentList
            attachments={attachments}
            isQuarantined
          />,
        );

        expect(html)
          .toContain("cv.pdf");
        expect(html)
          .not.toContain("<a ");
        expect(html)
          .toContain(
            "Pobieranie załączników zablokowane dla wiadomości w kwarantannie.",
          );
      },
    );

    it(
      "renders unsafe attachment URLs as text",
      () => {
        vi.stubGlobal("location", { protocol: "https:" });
        const unsafeAttachments = [
          {
            filename: "evil.txt",
            id: "a1",
            url: ["java", "script:alert(1)"].join(""),
          },
        ];

        const html = renderToStaticMarkup(
          <AttachmentList
            attachments={unsafeAttachments}
            isQuarantined={false}
          />,
        );

        expect(html)
          .toContain("evil.txt");
        expect(html)
          .not.toContain("<a ");
      },
    );
  },
);
