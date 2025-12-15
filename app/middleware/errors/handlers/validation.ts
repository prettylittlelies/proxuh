import type { Context } from "hono";
import { ValidationError } from "@/lib/security/validation";
import { HTTP_STATUS } from "@/app/config";

export async function validationErrorHandler(c: Context, error: ValidationError) {
    const requestId = c.get("requestId");

    return c.json(
        {
            error: error.message,
            type: "validation_error",
            requestId,
            timestamp: Date.now(),
        },
        HTTP_STATUS.BAD_REQUEST
    );
}
