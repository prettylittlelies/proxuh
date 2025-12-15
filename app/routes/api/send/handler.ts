import type { AppContext } from "@/app/core";
import { sendRoute } from "./route";
import { generateJobId } from "@/lib/util/crypto";
import { normalizeRequest } from "@/lib/validation/normalize";
import { ValidationError } from "@/lib/security/validation";

export function createSendHandler(ctx: AppContext) {
    return async (c: any) => {
        try {
            const input = c.req.valid("json");
            const normalized = normalizeRequest(input);
            const jobId = generateJobId();

            ctx.queue.enqueue(jobId, normalized);

            return c.json({
                id: jobId,
                status: "queued" as const,
                time: Date.now(),
            }, 200);
        } catch (error) {
            if (error instanceof ValidationError) {
                return c.json({
                    error: error.message,
                    type: "validation_error",
                    requestId: c.get("requestId"),
                    timestamp: Date.now(),
                }, 400);
            }
            return c.json({
                error: "Internal server error",
                type: "internal_error",
                requestId: c.get("requestId"),
                timestamp: Date.now(),
            }, 500);
        }
    };
}

export { sendRoute };
