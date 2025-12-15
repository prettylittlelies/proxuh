import type { Context } from "hono";
import { HTTP_STATUS } from "@/app/config";
import { Logger } from "@/lib/util/logger";

export async function internalErrorHandler(c: Context, error: Error) {
    const requestId = c.get("requestId");

    Logger.error(`${error.message} | path ${c.req.path} | method ${c.req.method} | requestId ${requestId}`);
    if (error.stack) {
        Logger.error(`stack ${error.stack}`);
    }

    return c.json(
        {
            error: "...",
            type: "internal_error",
            requestId,
            timestamp: Date.now(),
        },
        HTTP_STATUS.INTERNAL_ERROR
    );
}
