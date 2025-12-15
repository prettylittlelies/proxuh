import { apiReference } from "@scalar/hono-api-reference";

export const scalarConfig = apiReference({
    url: "/openapi.json",
    theme: "deepSpace",
    layout: "modern",
    defaultHttpClient: {
        targetKey: "js",
        clientKey: "fetch",
    },
});
