export interface Environment {
    port: number;
    nodeEnv: string;
    logLevel: string;
    corsOrigins: string[];
    enableMetrics: boolean;
    enableRateLimit: boolean;
}
