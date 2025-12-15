import type { JobQueue } from "@/lib/queue/jobs";
import type { SSEBroadcaster } from "@/types/sse/broadcaster";
import type { MetricsCollector } from "@/app/core";
import { executeFetch } from "@/lib/fetch/executor";
import { Logger } from "@/lib/util/logger";

export class WorkerPool {
    private queue: JobQueue;
    private broadcaster: SSEBroadcaster;
    private metrics: MetricsCollector;
    private workerCount: number;
    private running: boolean = false;
    private activeWorkers: number = 0;

    constructor(
        queue: JobQueue,
        broadcaster: SSEBroadcaster,
        metrics: MetricsCollector,
        workerCount: number = 8
    ) {
        this.queue = queue;
        this.broadcaster = broadcaster;
        this.metrics = metrics;
        this.workerCount = workerCount;
    }

    start(): void {
        if (this.running) return;
        this.running = true;

        for (let i = 0; i < this.workerCount; i++) {
            this.spawnWorker();
        }

        Logger.info(`Worker pool started with ${this.workerCount} workers`);
    }

    stop(): void {
        this.running = false;
        Logger.info("Worker pool stopped");
    }

    getActiveWorkers(): number {
        return this.activeWorkers;
    }

    private spawnWorker(): void {
        const processNext = async () => {
            while (this.running) {
                const job = this.queue.dequeue();

                if (!job) {
                    await Bun.sleep(100);
                    continue;
                }

                this.activeWorkers++;

                try {
                    const firedAt = Date.now();

                    this.broadcaster.broadcast({
                        type: "rec:fired",
                        id: job.id,
                        data: {
                            state: "fired",
                            request: job.request,
                            timestamp: firedAt,
                        },
                    });

                    const result = await executeFetch(job.request);

                    this.broadcaster.broadcast({
                        type: "rec:done",
                        id: job.id,
                        data: {
                            state: "done",
                            request: result.request,
                            response: result.response,
                            timing: result.timing,
                            timestamp: result.timestamp,
                        },
                    });

                    this.metrics.incrementJobsCompleted();
                } catch (error) {
                    this.broadcaster.broadcast({
                        type: "rec:done",
                        id: job.id,
                        data: {
                            state: "done",
                            request: job.request,
                            response: {
                                status: 0,
                                headers: {},
                                body: error instanceof Error ? error.message : "Unknown error",
                            },
                            timing: {
                                dns: 0,
                                connect: 0,
                                ttfb: 0,
                                total: 0,
                            },
                            timestamp: Date.now(),
                        },
                    });

                    this.metrics.incrementJobsFailed();
                } finally {
                    this.activeWorkers--;
                }
            }
        };

        processNext();
    }
}
