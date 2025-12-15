import type { OpenAPIHono } from "@hono/zod-openapi";
import type { AppContext } from "@/app/core";
import { sendRoute, createSendHandler } from "./api/send";
import { createSSERoute } from "./api/sse";
import { createRootRoute, createHealthRoute, createMetricsRoute } from "./system";
import { createDocsRoute } from "./docs";

export function registerRoutes(app: OpenAPIHono, ctx: AppContext): void {
    app.get("/", createRootRoute());
    app.openapi(sendRoute, createSendHandler(ctx));
    app.get("/sse", createSSERoute(ctx));
    app.get("/health", createHealthRoute(ctx));
    app.get("/metrics", createMetricsRoute(ctx));
    app.get("/docs", createDocsRoute());

    app.notFound((c) => {
        return c.json(
            {
                error: "Not found",
                path: c.req.path,
                timestamp: Date.now(),
            },
            404
        );
    });
}
