import type { Context, Next } from "hono";
import { APP_CONFIG, HEADERS, HTTP_STATUS } from "@/app/config";

interface RateLimitEntry {
    count: number;
    resetAt: number;
}

const store = new Map<string, RateLimitEntry>();

function cleanupStore() {
    const now = Date.now();
    for (const [key, entry] of store.entries()) {
        if (entry.resetAt < now) {
            store.delete(key);
        }
    }
}

setInterval(cleanupStore, 60000);

export async function rateLimitMiddleware(c: Context, next: Next) {
    const clientId = c.req.header("x-forwarded-for") || c.req.header("x-real-ip") || "unknown";
    const now = Date.now();

    let entry = store.get(clientId);

    if (!entry || entry.resetAt < now) {
        entry = {
            count: 0,
            resetAt: now + APP_CONFIG.rateLimitWindow,
        };
        store.set(clientId, entry);
    }

    entry.count++;

    const remaining = Math.max(0, APP_CONFIG.rateLimitMax - entry.count);
    const resetIn = Math.ceil((entry.resetAt - now) / 1000);

    c.header(HEADERS.RATE_LIMIT, APP_CONFIG.rateLimitMax.toString());
    c.header(HEADERS.RATE_REMAINING, remaining.toString());
    c.header(HEADERS.RATE_RESET, resetIn.toString());

    if (entry.count > APP_CONFIG.rateLimitMax) {
        return c.json(
            {
                error: "seriously?",
                limit: APP_CONFIG.rateLimitMax,
                resetIn,
            },
            HTTP_STATUS.RATE_LIMITED
        );
    }

    await next();
}
