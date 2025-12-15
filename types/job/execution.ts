export interface ExecutionRequest {
    method: string;
    url: string;
    headers: Record<string, string>;
    body?: string;
    followRedirects: boolean;
    timeoutMs: number;
}

export interface ExecutionResponse {
    status: number;
    headers: Record<string, string>;
    body: string | null;
}

export interface ExecutionTiming {
    dns: number;
    connect: number;
    ttfb: number;
    total: number;
}

export interface ExecutionResult {
    request: ExecutionRequest;
    response: ExecutionResponse;
    timing: ExecutionTiming;
    timestamp: number;
}
