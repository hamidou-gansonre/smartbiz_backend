import type { Request, Response, NextFunction } from "express";
import type { UserService } from "../use-cases/UserService";
import type { CreateUserDTO, UpdateUserDTO } from "../domain/user.types";

interface AuthenticatedRequest extends Request {
    user?: {
        id: string;
        role: string;
        tenantId: string;
    };
}

export class UserController {
    constructor(private readonly userService: UserService) {}

    createUser = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
        try {
            const dto: CreateUserDTO = req.body;
            const user = await this.userService.createUser(dto, req.user?.id);
            res.status(201).json({ success: true, data: user });
        } catch (error) {
            next(error);
        }
    };

    getUserById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const user = await this.userService.getUserById(req.params.id);
            res.status(200).json({ success: true, data: user });
        } catch (error) {
            next(error);
        }
    };

    getUsersByTenant = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
        try {
            const { page = 1, limit = 20, includeDeleted = false } = req.query;
            const tenantId = req.params.tenantId;

            const { users, total } = await this.userService.getUsersByTenant(
                tenantId,
                {
                    includeDeleted: includeDeleted === "true",
                    limit: Number(limit),
                    offset: (Number(page) - 1) * Number(limit),
                }
            );

            res.status(200).json({
                success: true,
                data: users,
                pagination: {
                    page: Number(page),
                    limit: Number(limit),
                    total,
                    totalPages: Math.ceil(total / Number(limit)),
                },
            });
        } catch (error) {
            next(error);
        }
    };

    updateUser = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
        try {
            const dto: UpdateUserDTO = req.body;
            const user = await this.userService.updateUser(
                req.params.id,
                dto,
                req.user?.id || "",
                req.user?.role || "MEMBER"
            );
            res.status(200).json({ success: true, data: user });
        } catch (error) {
            next(error);
        }
    };

    softDeleteUser = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
        try {
            await this.userService.softDeleteUser(
                req.params.id,
                req.user?.id || "",
                req.user?.id || "",
                req.user?.role || "MEMBER"
            );
            res.status(204).send();
        } catch (error) {
            next(error);
        }
    };

    restoreUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const user = await this.userService.restoreUser(req.params.id);
            res.status(200).json({ success: true, data: user });
        } catch (error) {
            next(error);
        }
    };

    deleteUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            await this.userService.deleteUser(req.params.id);
            res.status(204).send();
        } catch (error) {
            next(error);
        }
    };

    consumeAICredits = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const { amount } = req.body;
            await this.userService.consumeAICredits(req.params.id, amount);
            res.status(200).json({ success: true, message: "AI credits consumed" });
        } catch (error) {
            next(error);
        }
    };
}

