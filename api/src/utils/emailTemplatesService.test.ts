import { describe, expect, it } from "vitest";

import { emailTemplatesService } from "./emailTemplatesService";

describe(
  "emailTemplatesService",
  () => {
    it(
      "extracts the subject from the template title",
      () => {
        expect(emailTemplatesService.getSubjectFromTemplate(
          "<html><head><title>Nowa wiadomość</title></head></html>",
        ))
          .toBe("Nowa wiadomość");
      },
    );

    it(
      "returns an empty subject when no title exists",
      () => {
        expect(emailTemplatesService.getSubjectFromTemplate("<p>Brak tytułu</p>"))
          .toBe("");
      },
    );
  },
);
