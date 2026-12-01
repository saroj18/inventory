const ACCESS_TOKEN_KEY = "stockflow.accessToken";
const REFRESH_TOKEN_KEY = "stockflow.refreshToken";

function read(key: string) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* storage unavailable */
  }
}

function remove(key: string) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* storage unavailable */
  }
}

export const tokenStorage = {
  getAccessToken: () => read(ACCESS_TOKEN_KEY),
  getRefreshToken: () => read(REFRESH_TOKEN_KEY),
  setTokens(accessToken: string, refreshToken?: string | null) {
    write(ACCESS_TOKEN_KEY, accessToken);
    if (refreshToken) write(REFRESH_TOKEN_KEY, refreshToken);
  },
  clear() {
    remove(ACCESS_TOKEN_KEY);
    remove(REFRESH_TOKEN_KEY);
  },
};
