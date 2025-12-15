import type { Context, Next } from "hono";

// this is basically useless but adding it for future use
export async function compressionMiddleware(c: Context, next: Next) {
    await next();

    const acceptEncoding = c.req.header("accept-encoding") || "";
    const contentType = c.res.headers.get("content-type") || "";

    const shouldCompress =
        (contentType.includes("application/json") ||
            contentType.includes("text/") ||
            contentType.includes("text/event-stream")) &&
        acceptEncoding.includes("gzip");

    if (shouldCompress && c.res.body) {
        const originalBody = c.res.body;

        if (typeof originalBody === "string") {
            const compressed = Bun.gzipSync(new TextEncoder().encode(originalBody));
            c.header("Content-Encoding", "gzip");
            return c.body(compressed);
        }
    }
}
