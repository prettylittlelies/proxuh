import { z } from "@hono/zod-openapi";

export const FetchRequestSchema = z.object({
    method: z.enum(["GET", "POST", "HEAD"]).openapi({
        description: "HTTP method",
        example: "GET",
    }),
    url: z.string().url().openapi({
        description: "Target URL (must be allowlisted)",
        example: "https://api.github.com/users/octocat",
    }),
    headers: z.record(z.string(), z.string()).optional().openapi({
        example: { "User-Agent": "Proxuh/1.0" },
    }),
    body: z.string().optional().openapi({
        description: "Request body",
    }),
    followRedirects: z.boolean().optional().default(true).openapi({
        description: "Follow HTTP redirects",
        example: true,
    }),
    timeoutMs: z.number().min(100).max(30000).optional().default(10000).openapi({
        description: "Request timeout in milliseconds",
        example: 10000,
    }),
}).openapi("FetchRequest");

export const SubmitResponseSchema = z.object({
    id: z.string().openapi({
        description: "Job ID",
        example: "a1b2c3d4e5f6",
    }),
    status: z.literal("queued").openapi({
        description: "Job status",
    }),
    time: z.number().openapi({
        description: "Timestamp when job was queued",
        example: 1702648800000,
    }),
}).openapi("SubmitResponse");

export const ErrorResponseSchema = z.object({
    error: z.string().openapi({
        description: "Error message",
        example: "Invalid request",
    }),
    type: z.string().optional().openapi({
        description: "Error type",
        example: "validation_error",
    }),
    requestId: z.string().optional().openapi({
        description: "Request ID for tracing",
    }),
    timestamp: z.number().openapi({
        description: "Error timestamp",
    }),
}).openapi("ErrorResponse");
