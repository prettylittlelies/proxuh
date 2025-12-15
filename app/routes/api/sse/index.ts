import type { Context } from "hono";
import type { AppContext } from "@/app/core";
import type { SSEClient } from "@/types/sse/broadcaster";
import { formatSSEEvent } from "@/lib/sse/formatter";
import { generateJobId } from "@/lib/util/crypto";
import { Logger } from "@/lib/util/logger";

const SSE_HEADERS: Record<string, string> = Object.freeze({
    "Content-Type": "text/event-stream; charset=utf-8",
    "Cache-Control": "no-cache, no-transform",
    Connection: "keep-alive",
    "X-Accel-Buffering": "no",
    Pragma: "no-cache",
});

const HEARTBEAT_INTERVAL_MS = 5000;
const RETRY_DELAY_MS = 5000;
const MAX_REPLAY_EVENTS = 250;
const textEncoder = new TextEncoder();

class SSESession {
    private readonly clientId = generateJobId();
    private controller: ReadableStreamDefaultController<Uint8Array> | null = null;
    private keepAliveHandle: ReturnType<typeof setInterval> | null = null;
    private closed = false;
    private abortHandler?: () => void;

    constructor(
        private readonly ctx: AppContext,
        private readonly abortSignal: AbortSignal,
        private readonly lastEventId: string | null,
        private readonly heartbeatMs: number,
    ) { }

    open(controller: ReadableStreamDefaultController<Uint8Array>): void {
        this.controller = controller;

        const client: SSEClient = {
            id: this.clientId,
            controller,
            connectedAt: Date.now(),
        };

        this.ctx.broadcaster.register(client);
        Logger.info(`SSE client connected: ${this.clientId}`);

        this.bindAbort();
        this.bootstrapStream();
    }

    cancel(reason?: unknown): void {
        const suffix = reason ? `: ${String(reason)}` : "";
        this.close(`stream-cancelled${suffix}`);
    }

    private bindAbort(): void {
        this.abortHandler = () => this.close("client-aborted");
        this.abortSignal.addEventListener("abort", this.abortHandler);
    }

    private bootstrapStream(): void {
        this.safeEnqueue(`retry: ${RETRY_DELAY_MS}\n\n`);
        this.safeEnqueue(`:connected ${this.clientId}\n\n`);
        this.replayMissedEvents();
        this.dispatchKeepAlive();
        this.keepAliveHandle = setInterval(() => this.dispatchKeepAlive(), this.heartbeatMs);
    }

    private replayMissedEvents(): void {
        if (!this.lastEventId) {
            return;
        }

        const history = this.ctx.broadcaster.getEventHistory();
        if (!history.length) {
            return;
        }

        const pivotIndex = history.findIndex(({ event }) => event.id === this.lastEventId);
        const startIndex = pivotIndex >= 0 ? pivotIndex + 1 : Math.max(history.length - MAX_REPLAY_EVENTS, 0);
        const replay = history.slice(startIndex);

        if (!replay.length) {
            return;
        }

        for (const entry of replay) {
            this.safeEnqueue(formatSSEEvent(entry.event));
        }
    }

    private dispatchKeepAlive(): void {
        this.safeEnqueue(`:keep-alive ${Date.now()}\n\n`);
    }

    private safeEnqueue(payload: string): void {
        if (!this.controller || this.closed) {
            return;
        }

        try {
            this.controller.enqueue(textEncoder.encode(payload));
        } catch (error) {
            const reason = error instanceof Error ? error.message : "controller-closed";
            Logger.warn(`SSE enqueue failed for ${this.clientId}: ${reason}`);
            this.close("enqueue-error");
        }
    }

    private close(reason: string): void {
        if (this.closed) {
            return;
        }

        this.closed = true;

        if (this.keepAliveHandle) {
            clearInterval(this.keepAliveHandle);
            this.keepAliveHandle = null;
        }

        if (this.abortHandler) {
            this.abortSignal.removeEventListener("abort", this.abortHandler);
            this.abortHandler = undefined;
        }

        this.ctx.broadcaster.unregister(this.clientId);

        try {
            this.controller?.close();
        } catch {
            // controller may already be closed
        } finally {
            this.controller = null;
        }

        Logger.info(`SSE client disconnected: ${this.clientId} (${reason})`);
    }
}

export function createSSERoute(ctx: AppContext) {
    return (c: Context) => {
        const lastEventId = c.req.raw.headers.get("last-event-id");
        const session = new SSESession(ctx, c.req.raw.signal, lastEventId, HEARTBEAT_INTERVAL_MS);

        const stream = new ReadableStream<Uint8Array>({
            start(controller) {
                session.open(controller);
            },
            cancel(reason) {
                session.cancel(reason);
            },
        });

        return new Response(stream, {
            status: 200,
            headers: SSE_HEADERS,
        });
    };
}
