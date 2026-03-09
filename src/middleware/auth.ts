import type { Request, Response, NextFunction } from "express";

/**
 * Authentication middleware placeholder.
 * Will be implemented when the Auth module is built.
 * Currently passes all requests through.
 */
export function authenticate(_req: Request, _res: Response, next: NextFunction): void {
    // TODO: Implement JWT verification
    // 1. Extract token from Authorization header
    // 2. Verify with jsonwebtoken
    // 3. Attach decoded payload to req.user
    // 4. Call next() or return 401
    next();
}

/**
 * Authorization middleware — checks if the authenticated user
 * has one of the required roles.
 */
export function authorize(...roles: string[]) {
    return (req: Request, res: Response, next: NextFunction): void => {
        if (!req.user || !roles.includes(req.user.role)) {
            res.status(403).json({ success: false, message: "Forbidden" });
            return;
        }
        next();
    };
}
