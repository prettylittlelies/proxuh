import type { ExecutionRequest, ExecutionResponse, ExecutionTiming } from "@/types/job/execution";

export type SSEEventType = "rec:queue" | "rec:fired" | "rec:done";

export interface SSEQueuedPayload {
    state: "queued";
    timestamp: number;
}

export interface SSEFiredPayload {
    state: "fired";
    request: ExecutionRequest;
    timestamp: number;
}

export interface SSEDonePayload {
    state: "done";
    request: ExecutionRequest;
    response: ExecutionResponse;
    timing: ExecutionTiming;
    timestamp: number;
}

export type SSEPayload = SSEQueuedPayload | SSEFiredPayload | SSEDonePayload;

export interface SSEEvent {
    type: SSEEventType;
    id: string;
    data: SSEPayload;
}
