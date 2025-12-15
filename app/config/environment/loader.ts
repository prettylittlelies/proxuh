import type { Environment } from "./types";

export function loadEnvironment(): Environment {
    return {
        port: parseInt(Bun.env.PORT || "3000", 10),
        nodeEnv: Bun.env.NODE_ENV || "development",
        logLevel: Bun.env.LOG_LEVEL || "info",
        corsOrigins: Bun.env.CORS_ORIGINS?.split(",") || ["*"],
        enableMetrics: Bun.env.ENABLE_METRICS !== "false",
        enableRateLimit: Bun.env.ENABLE_RATE_LIMIT !== "false",
    };
}
