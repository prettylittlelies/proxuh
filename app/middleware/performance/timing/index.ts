import type { Context, Next } from "hono";
import { HEADERS } from "@/app/config";

export async function timingMiddleware(c: Context, next: Next) {
    const start = performance.now();
    await next();
    const duration = Math.round((performance.now() - start) * 1000) / 1000;
    c.header(HEADERS.TIMING, `${duration}ms`);
}
