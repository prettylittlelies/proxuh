export interface Metrics {
    requestCount: number;
    errorCount: number;
    jobsQueued: number;
    jobsCompleted: number;
    jobsFailed: number;
    sseConnections: number;
    uptime: number;
    startTime: number;
}
