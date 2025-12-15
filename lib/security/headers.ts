const FORBIDDEN_HEADERS = new Set([
    "host",
    "connection",
    "keep-alive",
    "transfer-encoding",
    "upgrade",
    "proxy-connection",
    "proxy-authorization",
    "te",
    "trailers",
]);

export function sanitizeHeaders(
    headers: Record<string, string> | undefined
): Record<string, string> {
    if (!headers) return {};

    const sanitized: Record<string, string> = {};

    for (const [key, value] of Object.entries(headers)) {
        const normalized = key.toLowerCase();

        if (FORBIDDEN_HEADERS.has(normalized)) {
            continue;
        }

        if (typeof value === "string" && value.length > 0 && value.length <= 8192) {
            sanitized[key] = value;
        }
    }

    return sanitized;
}
