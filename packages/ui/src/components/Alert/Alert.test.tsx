import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { Alert } from "./Alert";

describe(
  "Alert",
  () => {
    it(
      "renders the message without a close button when no label is provided",
      () => {
        const html = renderToStaticMarkup(
          <Alert>Treść</Alert>,
        );

        expect(html)
          .toContain("Treść");
        expect(html)
          .not.toContain("<button");
      },
    );

    it(
      "renders the close label when it is provided",
      () => {
        const html = renderToStaticMarkup(
          <Alert closeLabel="Zamknij">Treść</Alert>,
        );

        expect(html)
          .toContain("Zamknij");
        expect(html)
          .toContain("<button");
      },
    );
  },
);
