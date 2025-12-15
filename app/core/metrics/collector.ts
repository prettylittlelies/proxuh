import type { Metrics } from "./types";

export class MetricsCollector {
    private metrics: Metrics;

    constructor() {
        this.metrics = {
            requestCount: 0,
            errorCount: 0,
            jobsQueued: 0,
            jobsCompleted: 0,
            jobsFailed: 0,
            sseConnections: 0,
            uptime: 0,
            startTime: Date.now(),
        };
    }

    incrementRequests(): void {
        this.metrics.requestCount++;
    }

    incrementErrors(): void {
        this.metrics.errorCount++;
    }

    incrementJobsQueued(): void {
        this.metrics.jobsQueued++;
    }

    incrementJobsCompleted(): void {
        this.metrics.jobsCompleted++;
    }

    incrementJobsFailed(): void {
        this.metrics.jobsFailed++;
    }

    setSSEConnections(count: number): void {
        this.metrics.sseConnections = count;
    }

    getMetrics(): Metrics {
        return {
            ...this.metrics,
            uptime: Date.now() - this.metrics.startTime,
        };
    }

    reset(): void {
        const startTime = this.metrics.startTime;
        this.metrics = {
            requestCount: 0,
            errorCount: 0,
            jobsQueued: 0,
            jobsCompleted: 0,
            jobsFailed: 0,
            sseConnections: 0,
            uptime: 0,
            startTime,
        };
    }
}
