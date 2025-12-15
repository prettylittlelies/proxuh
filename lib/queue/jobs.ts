import type { ExecutionRequest } from "@/types/job/execution";
import type { SSEBroadcaster } from "@/types/sse/broadcaster";

export interface Job {
    id: string;
    request: ExecutionRequest;
    queuedAt: number;
}

export interface JobQueue {
    enqueue(id: string, request: ExecutionRequest): void;
    dequeue(): Job | undefined;
    size(): number;
}

export class InMemoryJobQueue implements JobQueue {
    private queue: Job[] = [];
    private broadcaster: SSEBroadcaster;

    constructor(broadcaster: SSEBroadcaster) {
        this.broadcaster = broadcaster;
    }

    enqueue(id: string, request: ExecutionRequest): void {
        const job: Job = {
            id,
            request,
            queuedAt: Date.now(),
        };

        this.queue.push(job);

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
}
