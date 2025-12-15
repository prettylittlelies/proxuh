import type { Context } from "hono";
import { APP_CONFIG } from "@/app/config";

export function createRootRoute() {
    return (c: Context) => {
        return c.json({
            name: APP_CONFIG.name,
            version: APP_CONFIG.version,
            timestamp: Date.now(),
        });
    };
}
