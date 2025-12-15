export type HttpMethod = "GET" | "POST" | "HEAD";

export interface FetchRequest {
    method: HttpMethod;
    url: string;
    headers?: Record<string, string>;
    body?: string;
    followRedirects?: boolean;
    timeoutMs?: number;
}

export interface SubmitResponse {
    id: string;
    status: "queued";
    time: number;
}
