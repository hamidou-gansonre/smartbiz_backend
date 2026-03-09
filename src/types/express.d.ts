declare namespace Express {
    interface Request {
        user?: {
            id: string;
            email: string;
            tenantId: string;
            role: string;
        };
    }
}
