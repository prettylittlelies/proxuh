export const APP_CONFIG = {
    name: "proxuh",
    version: "0.1.2",
    workerPoolSize: 8,
    defaultTimeout: 10000,
    maxTimeout: 30000,
    maxBodySize: 1024 * 1024,
    keepAliveInterval: 15000,
    rateLimitWindow: 60000,
    rateLimitMax: 100,
} as const;
