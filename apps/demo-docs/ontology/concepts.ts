import type { Concept } from "@docs/core";

export const concepts: Concept[] = [
  {
    id: "concept.oauth",
    label: "OAuth 2.0",
    summary: "Delegated authorization protocol used by Acme to let third-party apps act on behalf of users.",
    aliases: ["oauth", "oauth2"],
  },
  {
    id: "concept.bearer-token",
    label: "Bearer Token",
    summary: "A credential passed in the Authorization header that grants the holder access to API resources.",
    aliases: ["access token", "api token"],
  },
];
