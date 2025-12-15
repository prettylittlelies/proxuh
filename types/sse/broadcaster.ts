import type { SSEEvent } from "@/types/sse/events";

export interface SSEEventHistoryEntry {
    event: SSEEvent;
    timestamp: number;
}

export interface SSEClient {
    id: string;
    controller: ReadableStreamDefaultController<Uint8Array>;
    connectedAt: number;
}

export interface SSEBroadcaster {
    register(client: SSEClient): void;
    unregister(clientId: string): void;
    broadcast(event: SSEEvent): void;
    clientCount(): number;
    getEventHistory(): SSEEventHistoryEntry[];
    clearEventHistory(): void;
}
