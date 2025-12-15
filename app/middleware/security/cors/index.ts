import type { Context, Next } from "hono";
import type { Environment } from "@/app/config";

export function createCorsMiddleware(env: Environment) {
    return async (c: Context, next: Next) => {
        const origin = c.req.header("origin");
        const allowedOrigins = env.corsOrigins;

        if (origin && (allowedOrigins.includes("*") || allowedOrigins.includes(origin))) {
            c.header("Access-Control-Allow-Origin", origin);
            c.header("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
            c.header("Access-Control-Allow-Headers", "Content-Type, Accept, pReqId");
            c.header("Access-Control-Max-Age", "86400");
            c.header("Access-Control-Expose-Headers", "pReqId, pResponseTime");
        }

        if (c.req.method === "OPTIONS") {
            return c.body(null, 204);
        }

        await next();
    };
}
