import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";
import { ApiError, toApiError } from "@/lib/api-error";
import { isRecord, unwrapEnvelope } from "@/lib/api";
import { env } from "@/lib/env";
import { tokenStorage } from "@/lib/token-storage";

export const api = axios.create({
  baseURL: env.apiUrl,
  timeout: env.apiTimeout,
  headers: { Accept: "application/json" },
});

const AUTH_ENDPOINTS_WITHOUT_REFRESH = ["/auth/login", "/auth/register", "/auth/refresh", "/auth/refresh-token"];

interface RetryableConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

interface RefreshResult {
  accessToken: string;
  refreshToken?: string;
}

function parseRefreshResponse(payload: unknown): RefreshResult | null {
  const root = unwrapEnvelope<unknown>(payload);
  if (!isRecord(root)) return null;

  const tokens = isRecord(root.tokens) ? root.tokens : root;
  const accessToken = tokens.accessToken ?? tokens.access_token ?? tokens.token;
  const refreshToken = tokens.refreshToken ?? tokens.refresh_token;

  if (typeof accessToken !== "string" || !accessToken) return null;
  return {
    accessToken,
    refreshToken: typeof refreshToken === "string" ? refreshToken : undefined,
  };
}

let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = tokenStorage.getRefreshToken();
  if (!refreshToken) return null;

  try {
    const response = await axios.post(
      `${env.apiUrl}/auth/refresh-token`,
      { refreshToken },
      { headers: { Accept: "application/json" }, timeout: env.apiTimeout },
    );
    const result = parseRefreshResponse(response.data);
    if (!result) return null;

    tokenStorage.setTokens(result.accessToken, result.refreshToken ?? refreshToken);
    return result.accessToken;
  } catch {
    return null;
  }
}

function endSession() {
  tokenStorage.clear();
  window.dispatchEvent(new CustomEvent("auth:session-expired"));
}

api.interceptors.request.use((config) => {
  const token = tokenStorage.getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as RetryableConfig | undefined;
    const status = error.response?.status;
    const url = original?.url ?? "";
    const skipRefresh = AUTH_ENDPOINTS_WITHOUT_REFRESH.some((endpoint) => url.includes(endpoint));

    if (status === 401 && original && !original._retry && !skipRefresh) {
      original._retry = true;

      refreshPromise ??= refreshAccessToken().finally(() => {
        refreshPromise = null;
      });

      const newToken = await refreshPromise;
      if (newToken) {
        original.headers.Authorization = `Bearer ${newToken}`;
        return api(original);
      }

      endSession();
      return Promise.reject(
        new ApiError("Your session has expired. Please sign in again.", 401),
      );
    }

    return Promise.reject(toApiError(error));
  },
);
