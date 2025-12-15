import type { FetchRequest } from "@/types/api/request";
import type { ExecutionRequest } from "@/types/job/execution";
import { validateUrl, ValidationError } from "@/lib/security/validation";
import { sanitizeHeaders } from "@/lib/security/headers";

const MAX_BODY_SIZE = 1024 * 1024;
const MAX_TIMEOUT = 30000;
const DEFAULT_TIMEOUT = 10000;

export function normalizeRequest(input: FetchRequest): ExecutionRequest {
    validateUrl(input.url);

    const method = input.method;
    if (!["GET", "POST", "HEAD"].includes(method)) {
        throw new ValidationError("method must be GET, POST, or HEAD");
    }

    let body: string | undefined;
    if (input.body) {
        if (typeof input.body !== "string") {
            throw new ValidationError("body must be a string");
        }
        if (input.body.length > MAX_BODY_SIZE) {
            throw new ValidationError("body exceeds maximum size");
        }
        body = input.body;
    }

    const timeoutMs = Math.min(
        input.timeoutMs && input.timeoutMs > 0 ? input.timeoutMs : DEFAULT_TIMEOUT,
        MAX_TIMEOUT
    );

    return {
        method,
        url: input.url,
        headers: sanitizeHeaders(input.headers),
        body,
        followRedirects: input.followRedirects ?? true,
        timeoutMs,
    };
}
