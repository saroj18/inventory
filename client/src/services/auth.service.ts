import { ApiError } from "@/lib/api-error";
import { isRecord, unwrapEnvelope } from "@/lib/api";
import { api } from "@/lib/axios";
import { tokenStorage } from "@/lib/token-storage";
import type {
  AuthResponse,
  ChangePasswordInput,
  ForgotPasswordInput,
  LoginInput,
  RegisterInput,
  ResetPasswordInput,
} from "@/types/auth";
import type { UpdateProfileInput, User } from "@/types/user";

const USER_ROLES = ["admin", "wholesaler", "customer"] as const;

function normalizeUserRecord(value: unknown): User {
  if (!isRecord(value)) {
    throw new ApiError("Unexpected user response from the server.");
  }

  const role =
    typeof value.role === "string" ? value.role.toLowerCase() : undefined;
  const id =
    typeof value._id === "string"
      ? value._id
      : typeof value.id === "string"
        ? value.id
        : undefined;

  if (
    !id ||
    typeof value.name !== "string" ||
    typeof value.email !== "string" ||
    !USER_ROLES.some((knownRole) => knownRole === role)
  ) {
    throw new ApiError("Unexpected user response from the server.");
  }

  return {
    ...value,
    _id: id,
    role: role as User["role"],
  } as unknown as User;
}

function normalizeUser(payload: unknown): User {
  const root = unwrapEnvelope<unknown>(payload);
  const source = isRecord(root) && isRecord(root.user) ? root.user : isRecord(root) && isRecord(root.data) ? root.data : root;
  return normalizeUserRecord(source);
}

function normalizeAuth(payload: unknown): AuthResponse {
  const root = unwrapEnvelope<unknown>(payload);
  if (!isRecord(root)) {
    throw new ApiError("Unexpected authentication response from the server.");
  }

  const container = isRecord(root.tokens) ? root.tokens : root;
  const userSource = isRecord(root.user) ? root.user : isRecord(root.data) ? root.data : root;
  const user = isRecord(userSource) && (userSource as any).email ? normalizeUserRecord(userSource) : undefined;
  const accessToken = container.accessToken ?? container.access_token ?? container.token;
  const refreshToken = container.refreshToken ?? container.refresh_token;

  if (!user || typeof accessToken !== "string" || !accessToken) {
    throw new ApiError("Unexpected authentication response from the server.");
  }

  return {
    user,
    accessToken,
    refreshToken: typeof refreshToken === "string" ? refreshToken : undefined,
  };
}

export const authService = {
  async login(input: LoginInput): Promise<AuthResponse> {
    const response = await api.post("/auth/login", input);
    return normalizeAuth(response.data);
  },

  async register(input: RegisterInput): Promise<AuthResponse> {
    const response = await api.post("/auth/register", input);
    return normalizeAuth(response.data);
  },

  async me(): Promise<User> {
    const response = await api.get("/auth/me");
    return normalizeUser(response.data);
  },

  async logout(): Promise<void> {
    await api.post("/auth/logout", { refreshToken: tokenStorage.getRefreshToken() });
  },

  async forgotPassword(input: ForgotPasswordInput): Promise<void> {
    await api.post("/auth/forgot-password", input);
  },

  async resetPassword(input: ResetPasswordInput): Promise<void> {
    await api.post("/auth/reset-password", input);
  },

  async updateProfile(input: UpdateProfileInput): Promise<User> {
    const response = await api.patch("/auth/me", input);
    return normalizeUser(response.data);
  },

  async changePassword(input: ChangePasswordInput): Promise<void> {
    await api.patch("/auth/change-password", input);
  },
};
