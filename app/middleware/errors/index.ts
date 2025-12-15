import type { Context } from "hono";
import { ValidationError } from "@/lib/security/validation";
import { validationErrorHandler, internalErrorHandler } from "./handlers";

export async function errorHandlerMiddleware(c: Context, next: Function) {
    try {
        await next();
    } catch (error) {
        if (error instanceof ValidationError) {
            return validationErrorHandler(c, error);
        }

        if (error instanceof Error) {
            return internalErrorHandler(c, error);
        }

        return internalErrorHandler(c, new Error("Unknown error"));
    }
}
