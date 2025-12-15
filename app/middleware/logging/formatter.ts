import type { LogEntry } from "@/app/middleware/logging/types";
import { Logger } from "@/lib/util/logger";

export function formatLogEntry(entry: LogEntry): string {
    return `${entry.method} ${entry.path} ${entry.status} ${entry.duration}`;
}

export function logInfo(entry: LogEntry): void {
    Logger.info(formatLogEntry(entry));
}

export function logWarn(entry: LogEntry): void {
    Logger.warn(formatLogEntry(entry));
}

export function logError(entry: LogEntry): void {
    Logger.error(formatLogEntry(entry));
}
