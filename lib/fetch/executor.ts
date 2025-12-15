import type { ExecutionRequest, ExecutionResult } from "@/types/job/execution";

interface TimingMarks {
    startTime: number;
    dnsStart: number;
    dnsEnd: number;
    connectStart: number;
    connectEnd: number;
    ttfbStart: number;
    ttfbEnd: number;
    endTime: number;
}

export async function executeFetch(request: ExecutionRequest): Promise<ExecutionResult> {
    const marks: Partial<TimingMarks> = {};
    marks.startTime = performance.now();

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), request.timeoutMs);

    try {
        marks.dnsStart = performance.now();
        marks.dnsEnd = performance.now();

        marks.connectStart = performance.now();

        const fetchOptions: RequestInit = {
            method: request.method,
            headers: request.headers,
            body: request.body,
            redirect: request.followRedirects ? "follow" : "manual",
            signal: controller.signal,
        };

        marks.connectEnd = performance.now();
        marks.ttfbStart = performance.now();

        const response = await fetch(request.url, fetchOptions);

        marks.ttfbEnd = performance.now();

        const responseHeaders: Record<string, string> = {};
        response.headers.forEach((value, key) => {
            responseHeaders[key] = value;
        });

        let body: string | null = null;
        const contentType = response.headers.get("content-type") || "";

        if (
            response.body &&
            (contentType.includes("application/json") ||
                contentType.includes("text/") ||
                contentType.includes("application/xml")) // uhh
        ) {
            try {
                body = await response.text();
            } catch {
                body = null;
            }
        }

        marks.endTime = performance.now();

        return {
            request: {
                method: request.method,
                url: request.url,
                headers: request.headers,
                body: request.body,
                followRedirects: request.followRedirects,
                timeoutMs: request.timeoutMs,
            },
            response: {
                status: response.status,
                headers: responseHeaders,
                body,
            },
            timing: {
                dns: Math.round((marks.dnsEnd! - marks.dnsStart!) * 1000) / 1000,
                connect: Math.round((marks.connectEnd! - marks.connectStart!) * 1000) / 1000,
                ttfb: Math.round((marks.ttfbEnd! - marks.ttfbStart!) * 1000) / 1000,
                total: Math.round((marks.endTime! - marks.startTime!) * 1000) / 1000,
            },
            timestamp: Date.now(),
        };
    } finally {
        clearTimeout(timeout);
    }
}
