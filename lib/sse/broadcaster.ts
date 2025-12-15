import type { SSEBroadcaster, SSEClient, SSEEventHistoryEntry } from "@/types/sse/broadcaster";
import type { SSEEvent } from "@/types/sse/events";
import type { MetricsCollector } from "@/app/core";
import { formatSSEEvent } from "@/lib/sse/formatter";
import { Logger } from "@/lib/util/logger";

export class extSSEBroadcaster implements SSEBroadcaster {
    private readonly clients: Map<string, SSEClient> = new Map();
    private readonly metrics: MetricsCollector;
    private readonly eventHistory: SSEEventHistoryEntry[] = [];
    private readonly maxHistorySize: number = 1000;
    private readonly encoder = new TextEncoder();

    constructor(metrics: MetricsCollector) {
        this.metrics = metrics;
    }

    register(client: SSEClient): void {
        this.clients.set(client.id, client);
        this.metrics.setSSEConnections(this.clients.size);
        Logger.info(`SSE client connected: ${client.id}, total: ${this.clients.size}`);
    }

    unregister(clientId: string): void {
        this.clients.delete(clientId);
        this.metrics.setSSEConnections(this.clients.size);
        Logger.info(`SSE client disconnected: ${clientId}, total: ${this.clients.size}`);
    }

    broadcast(event: SSEEvent): void {
        this.appendToHistory(event);

        const payload = this.encoder.encode(formatSSEEvent(event));
        const deadClients: string[] = [];

        for (const client of this.clients.values()) {
            if (!this.deliverToClient(client, payload)) {
                deadClients.push(client.id);
            }
        }

        for (const clientId of deadClients) {
            this.unregister(clientId);
        }
    }

    clientCount(): number {
        return this.clients.size;
    }

    getEventHistory(): SSEEventHistoryEntry[] {
        return [...this.eventHistory];
    }

    clearEventHistory(): void {
        this.eventHistory.length = 0;
    }

    private appendToHistory(event: SSEEvent): void {
        this.eventHistory.push({ event, timestamp: Date.now() });

        if (this.eventHistory.length > this.maxHistorySize) {
            this.eventHistory.shift();
        }
    }

    private deliverToClient(client: SSEClient, payload: Uint8Array): boolean {
        try {
            client.controller.enqueue(payload);
            return true;
        } catch (error) {
            const reason = error instanceof Error ? error.message : "unknown";
            Logger.warn(`SSE client ${client.id} delivery failed: ${reason}`);
            return false;
        }
    }
}
