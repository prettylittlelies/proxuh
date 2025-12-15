export class Logger {
    private static logFormats: Record<string, string> = {
        INFO: "\x1b[32m[INFO] {}\x1b[90m , \x1b[0m{}\x1b[0m",
        WARNING: "\x1b[33m[WARN] {}\x1b[90m , \x1b[0m{}\x1b[0m",
        ERROR: "\x1b[31m[ERROR] {}\x1b[90m , \x1b[0m{}\x1b[0m",
        CRITICAL: "\x1b[31m[CRITICAL] {}\x1b[90m , \x1b[0m{}\x1b[0m",
    };

    static getCurrentTime(): string {
        return new Date().toTimeString().split(" ")[0];
    }

    static log(message: string, logType: string = "INFO"): void {
        const format = this.logFormats[logType] || this.logFormats.INFO;
        const formatted = format.replace("{}", this.getCurrentTime()).replace("{}", message);
        console.log(formatted);
    }

    static info(message: string): void {
        this.log(message, "INFO");
    }

    static warn(message: string): void {
        this.log(message, "WARNING");
    }

    static error(message: string): void {
        this.log(message, "ERROR");
    }

    static critical(message: string): void {
        this.log(message, "CRITICAL");
    }
}
