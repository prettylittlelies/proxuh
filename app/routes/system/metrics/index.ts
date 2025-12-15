import type { Context } from "hono";
import type { AppContext } from "@/app/core";

export function createMetricsRoute(ctx: AppContext) {
    return (c: Context) => {
        if (!ctx.env.enableMetrics) {
            return c.json({ error: "Metrics disabled" }, 404);
        }

        const metrics = ctx.metrics.getMetrics();

        return c.json({
            requests: {
                total: metrics.requestCount,
                errors: metrics.errorCount,
                successRate: metrics.requestCount > 0
                    ? ((metrics.requestCount - metrics.errorCount) / metrics.requestCount * 100).toFixed(2) + "%"
                    : "100%",
            },
            jobs: {
                queued: metrics.jobsQueued,
                completed: metrics.jobsCompleted,
                failed: metrics.jobsFailed,
                pending: ctx.queue.size(),
            },
            sse: {
                activeConnections: ctx.broadcaster.clientCount(),
            },
            system: {
                uptime: metrics.uptime,
                memory: process.memoryUsage ? {
                    rss: Math.round(process.memoryUsage().rss / 1024 / 1024) + "MB",
                    heapUsed: Math.round(process.memoryUsage().heapUsed / 1024 / 1024) + "MB",
                } : null,
            },
            timestamp: Date.now(),
        });
    };
}
