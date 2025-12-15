import type { Hono } from "hono";
import type { Environment } from "@/app/config";
import { errorHandlerMiddleware } from "./errors";
import { securityHeadersMiddleware, createCorsMiddleware, rateLimitMiddleware } from "./security";
import { requestIdMiddleware } from "./request";
import { timingMiddleware } from "./performance";
import { createLoggerMiddleware } from "./logging";
export function registerMiddleware(app: Hono, env: Environment): void {
    app.use("*", errorHandlerMiddleware);
    app.use("*", securityHeadersMiddleware);
    app.use("*", requestIdMiddleware);
    app.use("*", timingMiddleware);
    app.use("*", createCorsMiddleware(env));
    app.use("*", createLoggerMiddleware(env));

    if (env.enableRateLimit) {
        app.use("*", rateLimitMiddleware);
    }
}
