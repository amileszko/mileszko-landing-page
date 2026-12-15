type OAuthCallback =
  | {
    code: string
    kind: "code"
    state: string | undefined
  } |
  { kind: "error" } |
  { kind: "none" };

const parseOAuthCallback = (href: string): OAuthCallback => {
  const parameters = new URL(href).searchParams;
  const error = parameters.get("error");

  if (error) {
    return { kind: "error" };
  }

  const code = parameters.get("code");

  return code ?
    {
      code,
      kind: "code",
      state: parameters.get("state") ?? undefined,
    } :
    { kind: "none" };
};

export { type OAuthCallback, parseOAuthCallback };
