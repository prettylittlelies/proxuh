import type { Context, Next } from "hono";
import { generateJobId } from "@/lib/util/crypto";
import { HEADERS } from "@/app/config";

export async function requestIdMiddleware(c: Context, next: Next) {
    const requestId = c.req.header(HEADERS.REQUEST_ID) || generateJobId();
    c.set("requestId", requestId);
    c.header(HEADERS.REQUEST_ID, requestId);
    await next();
}
