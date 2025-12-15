import type { SSEEvent } from "@/types/sse/events";

export function formatSSEEvent(event: SSEEvent): string {
    const lines: string[] = [];

    lines.push(`event: ${event.type}`);
    lines.push(`id: ${event.id}`);

    const jsonData = JSON.stringify(event.data);

    if (jsonData.length > 1024) {
        const chunks = jsonData.match(/.{1,1024}/g) || [];
        for (const chunk of chunks) {
            lines.push(`data: ${chunk}`);
        }
    } else {
        lines.push(`data: ${jsonData}`);
    }

    lines.push("");
    lines.push("");

    return lines.join("\n");
}
