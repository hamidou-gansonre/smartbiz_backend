import { Router } from "express";
import { UserController } from "./user.controller";
import { UserService } from "../use-cases/UserService";
import { PrismaUserRepository } from "../repository/PrismaUserRepository";
import { validate } from "../../../shared/middleware/validate";
import {
    createUserSchema,
    updateUserSchema,
    userIdParamSchema,
    tenantIdParamSchema,
    paginationSchema,
    softDeleteSchema,
    consumeAICreditsSchema,
} from "./user.validator";

const userRepository = new PrismaUserRepository();
const userService = new UserService(userRepository);
const userController = new UserController(userService);

const router = Router();

router.post("/", validate(createUserSchema), userController.createUser);

router.get(
    "/tenant/:tenantId",
    validate(tenantIdParamSchema),
    validate(paginationSchema),
    userController.getUsersByTenant
);

router.get("/:id", validate(userIdParamSchema), userController.getUserById);

router.patch("/:id", validate(updateUserSchema), userController.updateUser);

router.delete("/soft/:id", validate(softDeleteSchema), userController.softDeleteUser);

router.patch("/restore/:id", validate(userIdParamSchema), userController.restoreUser);

router.delete("/:id", validate(userIdParamSchema), userController.deleteUser);

router.post("/:id/ai-credits", validate(consumeAICreditsSchema), userController.consumeAICredits);

export default router;

