import type { ExecutionRequest } from "@/types/job/execution";
import type { SSEBroadcaster } from "@/types/sse/broadcaster";
import type { JobQueue, Job } from "@/lib/queue/jobs";
import type { MetricsCollector } from "@/app/core";

export class extJobQueue implements JobQueue {
    private queue: Job[] = [];
    private broadcaster: SSEBroadcaster;
    private metrics: MetricsCollector;
    private maxQueueSize: number;

    constructor(broadcaster: SSEBroadcaster, metrics: MetricsCollector, maxQueueSize: number = 500) {
        this.broadcaster = broadcaster;
        this.metrics = metrics;
        this.maxQueueSize = maxQueueSize;
    }

    enqueue(id: string, request: ExecutionRequest): void {
        if (this.queue.length >= this.maxQueueSize) {
            throw new Error("Queue at maximum capacity");
        }

        const job: Job = {
            id,
            request,
            queuedAt: Date.now(),
        };

        this.queue.push(job);
        this.metrics.incrementJobsQueued();

        this.broadcaster.broadcast({
            type: "rec:queue",
            id,
            data: {
                state: "queued",
                timestamp: job.queuedAt,
            },
        });
    }

    dequeue(): Job | undefined {
        return this.queue.shift();
    }

    size(): number {
        return this.queue.length;
    }

    clear(): void {
        this.queue = [];
    }

    peek(): Job | undefined {
        return this.queue[0];
    }
}
