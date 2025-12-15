import type { JobQueue } from "@/lib/queue/jobs";
import type { SSEBroadcaster } from "@/types/sse/broadcaster";
import type { MetricsCollector } from "@/app/core/metrics";
import type { Environment } from "@/app/config/environment";

export interface AppContext {
    queue: JobQueue;
    broadcaster: SSEBroadcaster;
    workerPool: any;
    metrics: MetricsCollector;
    env: Environment;
}
