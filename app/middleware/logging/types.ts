export interface LogEntry {
    requestId: string;
    method: string;
    path: string;
    status: number;
    duration: string;
    timestamp: string;
}
