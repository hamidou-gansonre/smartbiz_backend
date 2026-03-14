import { z } from "zod";
import { UserRole, AuthProvider, SubscriptionTier } from "@prisma/client";

export const USER_ROLES = ["OWNER", "ADMIN", "MEMBER", "VIEWER"] as const;
export const AUTH_PROVIDERS = ["EMAIL", "GOOGLE", "GITHUB"] as const;
export const SUBSCRIPTION_TIERS = ["FREE", "PRO", "ENTERPRISE"] as const;

const emailSchema = z
    .string()
    .email("Invalid email format");

const passwordSchema = z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Must contain at least one uppercase letter")
    .regex(/[0-9]/, "Must contain at least one number");

const uuidSchema = z
    .string()
    .uuid("Invalid UUID format");

export const createUserSchema = z.object({
    body: z.object({
        email: emailSchema,
        password: passwordSchema.optional(),
        name: z.string().min(1, "Name cannot be empty").optional(),
        tenantId: uuidSchema,
        authProvider: z.enum(AUTH_PROVIDERS).optional().default("EMAIL"),
        role: z.enum(USER_ROLES).optional().default("MEMBER"),
        locale: z.string().optional().default("en"),
        timezone: z.string().optional().default("UTC"),
    }),
});

export const updateUserSchema = z.object({
    params: z.object({
        id: uuidSchema,
    }),
    body: z.object({
        email: emailSchema.optional(),
        password: passwordSchema.optional(),
        name: z.string().min(1, "Name cannot be empty").optional(),
        role: z.enum(USER_ROLES).optional(),
        isActive: z.boolean().optional(),
        locale: z.string().optional(),
        timezone: z.string().optional(),
        avatarUrl: z.string().url("Invalid URL format").optional(),
    }),
});

export const userIdParamSchema = z.object({
    params: z.object({
        id: uuidSchema,
    }),
});

export const tenantIdParamSchema = z.object({
    params: z.object({
        tenantId: uuidSchema,
    }),
});

export const paginationSchema = z.object({
    page: z.coerce.number().int().positive().optional().default(1),
    limit: z.coerce.number().int().positive().max(100).optional().default(20),
    includeDeleted: z.coerce.boolean().optional().default(false),
});

export const listUsersSchema = z.object({
    params: tenantIdParamSchema.shape.params,
    query: paginationSchema,
});

export const softDeleteSchema = z.object({
    params: z.object({
        id: uuidSchema,
    }),
    body: z.object({
        deletedBy: uuidSchema.optional(),
    }),
});

export const updateUserRoleSchema = z.object({
    params: z.object({
        id: uuidSchema,
    }),
    body: z.object({
        role: z.enum(USER_ROLES),
    }),
});

export const consumeAICreditsSchema = z.object({
    params: z.object({
        id: uuidSchema,
    }),
    body: z.object({
        amount: z.number().int().positive("Amount must be a positive integer"),
    }),
});

export type CreateUserInput = z.infer<typeof createUserSchema>["body"];
export type UpdateUserInput = z.infer<typeof updateUserSchema>["body"];
export type UserIdParams = z.infer<typeof userIdParamSchema>["params"];
export type TenantIdParams = z.infer<typeof tenantIdParamSchema>["params"];
export type PaginationQuery = z.infer<typeof paginationSchema>["query"];
export type SoftDeleteInput = z.infer<typeof softDeleteSchema>["body"];
export type UpdateUserRoleInput = z.infer<typeof updateUserRoleSchema>["body"];
export type ConsumeAICreditsInput = z.infer<typeof consumeAICreditsSchema>["body"];

