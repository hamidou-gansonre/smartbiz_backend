import { Prisma } from "@prisma/client";
import prisma from "../../../shared/utils/prisma";
import type {
    IUserRepository,
    UserResponse,
    UserWithPassword,
    CreateUserData,
    UpdateUserData,
} from "../domain/user.types";

const userResponseSelect = {
    id: true,
    email: true,
    name: true,
    avatarUrl: true,
    locale: true,
    timezone: true,
    authProvider: true,
    emailVerified: true,
    lastLoginAt: true,
    role: true,
    isActive: true,
    deletedAt: true,
    deletedBy: true,
    tenantId: true,
    aiCreditsUsed: true,
    subscriptionTier: true,
    createdAt: true,
    updatedAt: true,
} as const;

export class PrismaUserRepository implements IUserRepository {
    async findById(id: string): Promise<UserResponse | null> {
        const user = await prisma.user.findUnique({
            where: { id },
            select: userResponseSelect,
        });
        return user as UserResponse | null;
    }

    async findByIdWithPassword(id: string): Promise<UserWithPassword | null> {
        const user = await prisma.user.findUnique({
            where: { id },
        });
        if (!user) return null;
        return {
            id: user.id,
            email: user.email,
            password: user.password,
            name: user.name,
            avatarUrl: user.avatarUrl,
            locale: user.locale,
            timezone: user.timezone,
            authProvider: user.authProvider,
            emailVerified: user.emailVerified,
            lastLoginAt: user.lastLoginAt,
            role: user.role,
            isActive: user.isActive,
            deletedAt: user.deletedAt,
            tenantId: user.tenantId,
            aiCreditsUsed: user.aiCreditsUsed,
            subscriptionTier: user.subscriptionTier,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt,
        };
    }

    async findByEmail(email: string): Promise<UserWithPassword | null> {
        const user = await prisma.user.findUnique({
            where: { email },
        });
        if (!user) return null;
        return {
            id: user.id,
            email: user.email,
            password: user.password,
            name: user.name,
            avatarUrl: user.avatarUrl,
            locale: user.locale,
            timezone: user.timezone,
            authProvider: user.authProvider,
            emailVerified: user.emailVerified,
            lastLoginAt: user.lastLoginAt,
            role: user.role,
            isActive: user.isActive,
            deletedAt: user.deletedAt,
            tenantId: user.tenantId,
            aiCreditsUsed: user.aiCreditsUsed,
            subscriptionTier: user.subscriptionTier,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt,
        };
    }

    async findByEmailInTenant(email: string, tenantId: string): Promise<UserResponse | null> {
        const user = await prisma.user.findFirst({
            where: { email, tenantId },
            select: userResponseSelect,
        });
        return user as UserResponse | null;
    }

    async findAll(
        tenantId: string,
        options?: { includeDeleted?: boolean; limit?: number; offset?: number }
    ): Promise<UserResponse[]> {
        const where: Prisma.UserWhereInput = {
            tenantId,
        };

        if (!options?.includeDeleted) {
            where.deletedAt = null;
        }

        const users = await prisma.user.findMany({
            where,
            select: userResponseSelect,
            orderBy: { createdAt: "desc" },
            take: options?.limit,
            skip: options?.offset,
        });

        return users as UserResponse[];
    }

    async count(tenantId: string, includeDeleted = false): Promise<number> {
        const where: Prisma.UserWhereInput = { tenantId };
        if (!includeDeleted) {
            where.deletedAt = null;
        }
        return prisma.user.count({ where });
    }

    async create(data: CreateUserData): Promise<UserResponse> {
        const user = await prisma.user.create({
            data: {
                email: data.email,
                password: data.hashedPassword,
                name: data.name,
                avatarUrl: data.avatarUrl,
                locale: data.locale,
                timezone: data.timezone,
                authProvider: data.authProvider,
                role: data.role,
                tenant: { connect: { id: data.tenantId } },
            },
            select: userResponseSelect,
        });
        return user as UserResponse;
    }

    async update(id: string, data: UpdateUserData): Promise<UserResponse> {
        const updateData: Prisma.UserUpdateInput = {};

        if (data.email !== undefined) {
            updateData.email = data.email;
        }
        if (data.hashedPassword !== undefined) {
            updateData.password = data.hashedPassword;
        }
        if (data.name !== undefined) {
            updateData.name = data.name;
        }
        if (data.avatarUrl !== undefined) {
            updateData.avatarUrl = data.avatarUrl;
        }
        if (data.locale !== undefined) {
            updateData.locale = data.locale;
        }
        if (data.timezone !== undefined) {
            updateData.timezone = data.timezone;
        }
        if (data.role !== undefined) {
            updateData.role = data.role;
        }
        if (data.isActive !== undefined) {
            updateData.isActive = data.isActive;
        }
        if (data.subscriptionTier !== undefined) {
            updateData.subscriptionTier = data.subscriptionTier;
        }

        const user = await prisma.user.update({
            where: { id },
            data: updateData,
            select: userResponseSelect,
        });
        return user as UserResponse;
    }

    async softDelete(id: string, deletedBy: string): Promise<void> {
        await prisma.user.update({
            where: { id },
            data: {
                deletedAt: new Date(),
                deletedBy,
                isActive: false,
            },
        });
    }

    async restore(id: string): Promise<void> {
        await prisma.user.update({
            where: { id },
            data: {
                deletedAt: null,
                deletedBy: null,
                isActive: true,
            },
        });
    }

    async delete(id: string): Promise<void> {
        await prisma.user.delete({ where: { id } });
    }

    async updateLastLogin(id: string): Promise<void> {
        await prisma.user.update({
            where: { id },
            data: { lastLoginAt: new Date() },
        });
    }

    async consumeAICredits(id: string, amount: number): Promise<void> {
        await prisma.user.update({
            where: { id },
            data: {
                aiCreditsUsed: { increment: amount },
            },
        });
    }
}

