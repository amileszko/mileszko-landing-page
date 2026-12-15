import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { ConfirmDialog } from "./ConfirmDialog";

describe(
  "ConfirmDialog",
  () => {
    it(
      "renders an accessible dialog with cancel and confirm actions",
      () => {
        const html = renderToStaticMarkup(
          <ConfirmDialog
            cancelLabel="Anuluj"
            confirmLabel="Usuń"
            description="Czy na pewno chcesz usunąć wiadomość?"
            onCancel={
              () => {
                return;
              }
            }
            onConfirm={
              () => {
                return;
              }
            }
            open
            title="Usunąć wiadomość?"
            tone="danger"
          />,
        );

        expect(html)
          .toContain("<dialog");
        expect(html)
          .toContain("Usunąć wiadomość?");
        expect(html)
          .toContain("Czy na pewno chcesz usunąć wiadomość?");
        expect(html)
          .toContain("Anuluj");
        expect(html)
          .toContain("Usuń");
        expect(html)
          .toMatch(/aria-labelledby="[^"]+"/u);
        expect(html)
          .toMatch(/aria-describedby="[^"]+"/u);
        expect(html)
          .toContain("bg-error-50");
      },
    );

    it(
      "disables both actions while confirming",
      () => {
        const html = renderToStaticMarkup(
          <ConfirmDialog
            cancelLabel="Anuluj"
            confirmLabel="Usuń"
            description="Czy na pewno chcesz usunąć wiadomość?"
            isConfirming
            onCancel={
              () => {
                return;
              }
            }
            onConfirm={
              () => {
                return;
              }
            }
            open
            title="Usunąć wiadomość?"
            tone="danger"
          />,
        );

        expect(html.match(/\bdisabled=""/gu))
          .toHaveLength(2);
      },
    );
  },
);
