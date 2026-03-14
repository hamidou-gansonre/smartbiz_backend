export type UserRole = "OWNER" | "ADMIN" | "MEMBER" | "VIEWER";
export type AuthProvider = "EMAIL" | "GOOGLE" | "GITHUB";
export type SubscriptionTier = "FREE" | "PRO" | "ENTERPRISE";

export const USER_ROLES: UserRole[] = ["OWNER", "ADMIN", "MEMBER", "VIEWER"];
export const AUTH_PROVIDERS: AuthProvider[] = ["EMAIL", "GOOGLE", "GITHUB"];
export const SUBSCRIPTION_TIERS: SubscriptionTier[] = ["FREE", "PRO", "ENTERPRISE"];

export interface CreateUserDTO {
    email: string;
    password?: string;
    name?: string;
    tenantId: string;
    authProvider?: AuthProvider;
    role?: UserRole;
    locale?: string;
    timezone?: string;
}

export interface UpdateUserDTO {
    email?: string;
    password?: string;
    hashedPassword?: string;
    name?: string;
    role?: UserRole;
    isActive?: boolean;
    locale?: string;
    timezone?: string;
    avatarUrl?: string;
    subscriptionTier?: SubscriptionTier;
}

export interface SoftDeleteUserDTO {
    deletedAt?: Date;
    deletedBy?: string;
}

export interface UserResponse {
    id: string;
    email: string;
    name: string | null;
    avatarUrl: string | null;
    locale: string;
    timezone: string;
    authProvider: AuthProvider;
    emailVerified: Date | null;
    lastLoginAt: Date | null;
    role: UserRole;
    isActive: boolean;
    deletedAt: Date | null;
    deletedBy: string | null;
    tenantId: string;
    aiCreditsUsed: number;
    subscriptionTier: SubscriptionTier | null;
    createdAt: Date;
    updatedAt: Date;
}

export interface UserWithPassword extends UserResponse {
    password: string | null;
}

export interface IUserRepository {
    findById(id: string): Promise<UserResponse | null>;
    findByIdWithPassword(id: string): Promise<UserWithPassword | null>;
    findByEmail(email: string): Promise<UserWithPassword | null>;
    findByEmailInTenant(email: string, tenantId: string): Promise<UserResponse | null>;
    findAll(
        tenantId: string,
        options?: {
            includeDeleted?: boolean;
            limit?: number;
            offset?: number;
        }
    ): Promise<UserResponse[]>;
    count(tenantId: string, includeDeleted?: boolean): Promise<number>;
    create(data: CreateUserData): Promise<UserResponse>;
    update(id: string, data: UpdateUserData): Promise<UserResponse>;
    softDelete(id: string, deletedBy: string): Promise<void>;
    restore(id: string): Promise<void>;
    delete(id: string): Promise<void>;
    updateLastLogin(id: string): Promise<void>;
    consumeAICredits(id: string, amount: number): Promise<void>;
}

export interface CreateUserData {
    email: string;
    hashedPassword?: string;
    name?: string;
    avatarUrl?: string;
    locale?: string;
    timezone?: string;
    authProvider?: AuthProvider;
    role?: UserRole;
    tenantId: string;
}

export interface UpdateUserData {
    email?: string;
    hashedPassword?: string;
    name?: string;
    avatarUrl?: string;
    locale?: string;
    timezone?: string;
    role?: UserRole;
    isActive?: boolean;
    subscriptionTier?: SubscriptionTier;
}

