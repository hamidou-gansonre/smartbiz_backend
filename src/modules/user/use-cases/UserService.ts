import bcrypt from "bcrypt";
import type {
    IUserRepository,
    CreateUserDTO,
    UpdateUserDTO,
    UserResponse,
} from "../domain/user.types";
import { ConflictError } from "../../../shared/errors/ConflictError";
import { NotFoundError } from "../../../shared/errors/NotFoundError";
import { ForbiddenError } from "../../../shared/errors/ForbiddenError";

const SALT_ROUNDS = 12;

export class UserService {
    constructor(private readonly userRepo: IUserRepository) {}

    async createUser(dto: CreateUserDTO, createdBy?: string): Promise<UserResponse> {
        const existingUser = await this.userRepo.findByEmail(dto.email);
        if (existingUser) {
            throw new ConflictError("A user with this email already exists");
        }

        const existingInTenant = await this.userRepo.findByEmailInTenant(
            dto.email,
            dto.tenantId
        );
        if (existingInTenant) {
            throw new ConflictError(
                "A user with this email already exists in this tenant"
            );
        }

        const hashedPassword = dto.password
            ? await bcrypt.hash(dto.password, SALT_ROUNDS)
            : undefined;

        return this.userRepo.create({
            email: dto.email,
            hashedPassword,
            name: dto.name,
            tenantId: dto.tenantId,
            authProvider: dto.authProvider || "EMAIL",
            role: dto.role || "MEMBER",
            locale: dto.locale,
            timezone: dto.timezone,
        });
    }

    async getUserById(id: string): Promise<UserResponse> {
        const user = await this.userRepo.findById(id);
        if (!user) {
            throw new NotFoundError("User not found");
        }
        return user;
    }

    async getUserByIdWithPassword(id: string): Promise<ReturnType<IUserRepository["findByIdWithPassword"]>> {
        const user = await this.userRepo.findByIdWithPassword(id);
        if (!user) {
            throw new NotFoundError("User not found");
        }
        return user;
    }

    async getUsersByTenant(
        tenantId: string,
        options?: { includeDeleted?: boolean; limit?: number; offset?: number }
    ): Promise<{ users: UserResponse[]; total: number }> {
        const [users, total] = await Promise.all([
            this.userRepo.findAll(tenantId, options),
            this.userRepo.count(tenantId, options?.includeDeleted),
        ]);

        return { users, total };
    }

    async updateUser(
        id: string,
        dto: UpdateUserDTO,
        requestingUserId: string,
        requestingUserRole: string
    ): Promise<UserResponse> {
        const existingUser = await this.userRepo.findById(id);
        if (!existingUser) {
            throw new NotFoundError("User not found");
        }

        if (dto.email && dto.email !== existingUser.email) {
            const emailExists = await this.userRepo.findByEmailInTenant(
                dto.email,
                existingUser.tenantId
            );
            if (emailExists) {
                throw new ConflictError("This email is already in use");
            }
        }

        if (dto.role) {
            this.validateRoleChange(existingUser.role, dto.role, requestingUserRole);
        }

        if (dto.password) {
            const hashedPassword = await bcrypt.hash(dto.password, SALT_ROUNDS);
            dto = { ...dto, password: undefined, hashedPassword };
        }

        const updateData: UpdateUserDTO = {};
        if (dto.email) updateData.email = dto.email;
        if (dto.hashedPassword) updateData.hashedPassword = dto.hashedPassword;
        if (dto.name !== undefined) updateData.name = dto.name;
        if (dto.role) updateData.role = dto.role;
        if (dto.isActive !== undefined) updateData.isActive = dto.isActive;
        if (dto.locale) updateData.locale = dto.locale;
        if (dto.timezone) updateData.timezone = dto.timezone;
        if (dto.avatarUrl) updateData.avatarUrl = dto.avatarUrl;

        return this.userRepo.update(id, updateData);
    }

    private validateRoleChange(
        currentRole: string,
        newRole: string,
        requestingUserRole: string
    ): void {
        const roleHierarchy = ["VIEWER", "MEMBER", "ADMIN", "OWNER"];
        const currentIndex = roleHierarchy.indexOf(currentRole);
        const newIndex = roleHierarchy.indexOf(newRole);
        const requestIndex = roleHierarchy.indexOf(requestingUserRole);

        if (requestIndex < 2 && newRole === "OWNER") {
            throw new ForbiddenError("Only OWNER can assign OWNER role");
        }

        if (requestIndex <= currentIndex && requestIndex < 3) {
            throw new ForbiddenError(
                "You cannot change role of user with equal or higher role"
            );
        }
    }

    async softDeleteUser(
        id: string,
        deletedBy: string,
        requestingUserId: string,
        requestingUserRole: string
    ): Promise<void> {
        const user = await this.userRepo.findById(id);
        if (!user) {
            throw new NotFoundError("User not found");
        }

        if (user.id === requestingUserId) {
            throw new ForbiddenError("You cannot delete yourself");
        }

        const roleHierarchy = ["VIEWER", "MEMBER", "ADMIN", "OWNER"];
        const userIndex = roleHierarchy.indexOf(user.role);
        const requestIndex = roleHierarchy.indexOf(requestingUserRole);

        if (requestIndex <= userIndex && requestIndex < 3) {
            throw new ForbiddenError(
                "You cannot delete user with equal or higher role"
            );
        }

        await this.userRepo.softDelete(id, deletedBy);
    }

    async restoreUser(id: string): Promise<UserResponse> {
        const user = await this.userRepo.findById(id);
        if (!user) {
            throw new NotFoundError("User not found");
        }

        if (!user.deletedAt) {
            throw new ConflictError("User is not deleted");
        }

        await this.userRepo.restore(id);
        return this.userRepo.findById(id) as Promise<UserResponse>;
    }

    async deleteUser(id: string): Promise<void> {
        const user = await this.userRepo.findById(id);
        if (!user) {
            throw new NotFoundError("User not found");
        }

        await this.userRepo.delete(id);
    }

    async updateLastLogin(id: string): Promise<void> {
        await this.userRepo.updateLastLogin(id);
    }

    async consumeAICredits(id: string, amount: number): Promise<void> {
        const user = await this.userRepo.findById(id);
        if (!user) {
            throw new NotFoundError("User not found");
        }

        if (!user.isActive) {
            throw new ForbiddenError("Cannot use AI credits for inactive user");
        }

        await this.userRepo.consumeAICredits(id, amount);
    }

    async verifyPassword(userId: string, password: string): Promise<boolean> {
        const user = await this.userRepo.findByIdWithPassword(userId);
        if (!user || !user.password) {
            return false;
        }

        return bcrypt.compare(password, user.password);
    }
}

