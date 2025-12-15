import { OpenAPIHono } from "@hono/zod-openapi";
import type { Environment, AppContext } from "@/app";
import { registerMiddleware } from "@/app/middleware";
import { registerRoutes } from "@/app/routes";

export function createApp(ctx: AppContext): OpenAPIHono {
    const app = new OpenAPIHono();

    app.doc("/openapi.json", {
        openapi: "0.1.2",
        info: {
            version: "0.1.2",
            title: "proxuh",
            description: "proxy service with fetch jobs and SSE updates",
        },
    });

    registerMiddleware(app as any, ctx.env);
    registerRoutes(app, ctx);

    return app;
}

export function createServer(app: OpenAPIHono, env: Environment) {
    return {
        port: env.port,
        fetch: app.fetch,
        development: env.nodeEnv === "development",
    };
}
