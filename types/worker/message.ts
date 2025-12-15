import type { ExecutionRequest, ExecutionResult } from "@/types/job/execution";

export interface WorkerTask {
    jobId: string;
    request: ExecutionRequest;
}

export interface WorkerResult {
    jobId: string;
    result: ExecutionResult;
    error?: string;
}

export type WorkerMessage = WorkerTask | WorkerResult;
