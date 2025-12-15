import type { Context } from "hono";
import type { AppContext } from "@/app/core";
import { APP_CONFIG } from "@/app/config";

export function createHealthRoute(ctx: AppContext) {
    return (c: Context) => {
        const queueSize = ctx.queue.size();
        const clientCount = ctx.broadcaster.clientCount();
        const isHealthy = queueSize < 1000 && clientCount < 100;

        return c.json({
            status: isHealthy ? "ok" : "degraded",
            version: APP_CONFIG.version,
            queue: {
                size: queueSize,
                capacity: "unlimited",
            },
            sse: {
                clients: clientCount,
            },
            uptime: Math.floor((Date.now() - ctx.metrics.getMetrics().startTime) / 1000),
            timestamp: Date.now(),
        });
    };
}
