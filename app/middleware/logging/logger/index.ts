import type { Context, Next } from "hono";
import type { Environment } from "@/app/config";
import type { LogEntry } from "@/app/middleware/logging/types";
import { logInfo, logWarn, logError } from "@/app/middleware/logging/formatter";

export function createLoggerMiddleware(env: Environment) {
    const shouldLog = env.logLevel !== "silent";

    return async (c: Context, next: Next) => {
        if (!shouldLog) {
            await next();
            return;
        }

        const start = Date.now();
        const requestId = c.get("requestId");
        const method = c.req.method;
        const path = c.req.path;

        await next();

        const duration = Date.now() - start;
        const status = c.res.status;

        const logEntry: LogEntry = {
            requestId,
            method,
            path,
            status,
            duration: `${duration}ms`,
            timestamp: new Date().toISOString(),
        };

        if (status >= 500) {
            logError(logEntry);
        } else if (status >= 400) {
            logWarn(logEntry);
        } else {
            logInfo(logEntry);
        }
    };
}
