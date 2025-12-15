import { loadEnvironment, APP_CONFIG } from "@/app/config";
import { MetricsCollector, createAppContext } from "@/app/core";
import { extSSEBroadcaster } from "@/lib/sse/broadcaster";
import { extJobQueue } from "@/lib/queue/queueJobs";
import { WorkerPool } from "@/lib/worker/pool";
import { createApp, createServer } from "@/app/server";
import { Logger } from "@/lib/util/logger";

const env = loadEnvironment();
const metrics = new MetricsCollector();
const broadcaster = new extSSEBroadcaster(metrics);
const queue = new extJobQueue(broadcaster, metrics);
const workerPool = new WorkerPool(queue, broadcaster, metrics, APP_CONFIG.workerPoolSize);

const appContext = createAppContext(queue, broadcaster, workerPool, metrics, env);
const app = createApp(appContext);

workerPool.start();

const server = createServer(app, env);

process.on("SIGINT", () => {
    Logger.info("Gracefully shutting down...");
    workerPool.stop();
    process.exit(0);
});

process.on("SIGTERM", () => {
    Logger.info("Gracefully shutting down...");
    workerPool.stop();
    process.exit(0);
});

Logger.info(`proxuh v${APP_CONFIG.version} | env ${env.nodeEnv} | port ${env.port}`);
Logger.info(`workers ${APP_CONFIG.workerPoolSize} | rl ${env.enableRateLimit ? "enabled" : "disabled"} | metrics ${env.enableMetrics ? "enabled" : "disabled"}`);
Logger.info(`docs http://localhost:${env.port}/docs`);
Logger.info("ready");

export default server;