import { isHostAllowed } from "@/config/allowed";

export class ValidationError extends Error {
    constructor(message: string) {
        super(message);
        this.name = "ValidationError";
    }
}

export function validateUrl(url: string): void {
    if (!url || typeof url !== "string") {
        throw new ValidationError("url is required and must be a string");
    }

    try {
        new URL(url);
    } catch {
        throw new ValidationError("url must be a valid absolute URL");
    }

    if (!isHostAllowed(url)) {
        throw new ValidationError("host not allowed");
    }
}
