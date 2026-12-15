import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeAll, describe, expect, it } from "vitest";

import { initI18next } from "../../../i18n/config";
import { loginConfigQueryKey } from "../../auth/api/useLoginConfigQuery";
import { AuthContext } from "../../auth/authContext";
import { ReplyForm } from "./ReplyForm";

describe(
  "ReplyForm",
  () => {
    beforeAll(async () => {
      await initI18next();
    });

    it(
      "associates the label, limits the length, and skips browser validation",
      () => {
        const queryClient = new QueryClient();

        queryClient.setQueryData(
          loginConfigQueryKey,
          {
            clientId: "client",
            cognitoDomain: "https://example.amazoncognito.com",
            maxReplyLength: 20_000,
            redirectUri: "https://admin.example/",
          },
        );

        const html = renderToStaticMarkup(
          <QueryClientProvider client={queryClient}>
            <AuthContext
              value={
                {
                  handleUnauthorized: async () => {
                    await Promise.resolve();
                  },
                  logout: () => {
                    return;
                  },
                  retryLogin: async () => {
                    await Promise.resolve();
                  },
                  retryLoginConfig: () => {
                    return;
                  },
                  state: {
                    accessToken: "token",
                    kind: "authenticated",
                  },
                }
              }
            >
              <ReplyForm
                isHidden={false}
                messageId="message-1"
                onStatusChange={status => status}
              />
            </AuthContext>
          </QueryClientProvider>,
        );
        const labelFor = /for="([^"]+)"/u.exec(html)?.[1];

        expect(html)
          .toContain("noValidate");
        expect(html)
          .toContain('data-testid="reply-form"');
        expect(html)
          .toContain('maxLength="20000"');
        expect(html)
          .toContain("Odpowiedź");
        expect(labelFor)
          .toBeDefined();
        expect(html)
          .toContain(`id="${labelFor}"`);
      },
    );
  },
);
