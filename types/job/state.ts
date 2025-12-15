export type JobState = "queued" | "fired" | "done" | "error";

export interface JobMeta {
    id: string;
    state: JobState;
    createdAt: number;
    firedAt?: number;
    completedAt?: number;
}
