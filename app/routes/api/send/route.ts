import { createRoute } from "@hono/zod-openapi";
import { FetchRequestSchema, SubmitResponseSchema, ErrorResponseSchema } from "@/app/schemas/api";

export const sendRoute = createRoute({
    method: "post",
    path: "/send",
    tags: ["Jobs"],
    summary: "Submit fetch job",
    description: "Enqueue a new fetch request for execution",
    request: {
        body: {
            content: {
                "application/json": {
                    schema: FetchRequestSchema,
                },
            },
        },
    },
    responses: {
        200: {
            content: {
                "application/json": {
                    schema: SubmitResponseSchema,
                },
            },
            description: "Job queued successfully",
        },
        400: {
            content: {
                "application/json": {
                    schema: ErrorResponseSchema,
                },
            },
            description: "Validation error",
        },
    },
});
