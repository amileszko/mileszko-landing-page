import { describe, expect, it } from "vitest";

import {
  buildAppRedirectUri,
  buildAuthorizeUrl,
  buildLogoutUrl,
  buildTokenUrl,
} from "./cognitoUrls";

const clientId = "client-id";
const cognitoDomain = "https://auth.example.com";
const redirectUri = "https://admin.example.com/";

describe(
  "cognito URLs",
  () => {
    it(
      "builds the legacy authorize URL",
      () => {
        expect(buildAuthorizeUrl({
          clientId,
          codeChallenge: "challenge",
          cognitoDomain,
          redirectUri,
          state: "state-value",
        }))
          .toBe([
            "https://auth.example.com/oauth2/authorize?client_id=client-id",
            "code_challenge=challenge",
            "code_challenge_method=S256",
            "redirect_uri=https%3A%2F%2Fadmin.example.com%2F",
            "response_type=code",
            "scope=openid+email",
            "state=state-value",
          ].join("&"));
      },
    );

    it(
      "builds the token endpoint",
      () => {
        expect(buildTokenUrl(cognitoDomain))
          .toBe("https://auth.example.com/oauth2/token");
      },
    );

    it(
      "builds the legacy logout URL",
      () => {
        expect(buildLogoutUrl({
          clientId,
          cognitoDomain,
          logoutUri: redirectUri,
        }))
          .toBe([
            "https://auth.example.com/logout?client_id=client-id",
            "logout_uri=https%3A%2F%2Fadmin.example.com%2F",
          ].join("&"));
      },
    );

    it(
      "uses the app origin with a trailing slash as the redirect",
      () => {
        expect(buildAppRedirectUri("https://admin.example.com"))
          .toBe(redirectUri);
      },
    );

    it(
      "ignores trailing slashes on the cognito domain",
      () => {
        const trailingSlashDomain = `${cognitoDomain}//`;

        expect(buildAuthorizeUrl({
          clientId,
          codeChallenge: "challenge",
          cognitoDomain: trailingSlashDomain,
          redirectUri,
          state: "state-value",
        }))
          .toBe(buildAuthorizeUrl({
            clientId,
            codeChallenge: "challenge",
            cognitoDomain,
            redirectUri,
            state: "state-value",
          }));
        expect(buildTokenUrl(trailingSlashDomain))
          .toBe(buildTokenUrl(cognitoDomain));
        expect(buildLogoutUrl({
          clientId,
          cognitoDomain: trailingSlashDomain,
          logoutUri: redirectUri,
        }))
          .toBe(buildLogoutUrl({
            clientId,
            cognitoDomain,
            logoutUri: redirectUri,
          }));
      },
    );
  },
);
