import type { Request, Response, NextFunction } from "express";
import { AppError } from "../shared/errors/AppError";
import { ValidationError } from "../shared/errors/ValidationError";

export function errorHandler(
    err: Error,
    _req: Request,
    res: Response,
    _next: NextFunction
): void {
    // Known, operational errors
    if (err instanceof AppError) {
        const response: Record<string, unknown> = {
            success: false,
            message: err.message,
        };

        // Include validation details if available
        if (err instanceof ValidationError && err.errors) {
            response.errors = err.errors;
        }

        res.status(err.statusCode).json(response);
        return;
    }

    // Unknown / programmer errors — log and return 500
    console.error("💥 Unexpected error:", err);
    res.status(500).json({
        success: false,
        message: "Internal server error",
    });
}
