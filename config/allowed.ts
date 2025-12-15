export const ALLOWED_HOSTS = new Set([
    "ipinfo.io",
    "api.github.com",
    "instagram.com",
    "www.instagram.com",
    "i.instagram.com",
]);

export function isHostAllowed(url: string): boolean {
    try {
        const parsed = new URL(url);
        return ALLOWED_HOSTS.has(parsed.host);
    } catch {
        return false;
    }
}
