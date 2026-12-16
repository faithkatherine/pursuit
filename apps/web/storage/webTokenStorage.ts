import type { ApolloTokenStorage } from "@shared/apollo";

const keys = {
  accessToken: "authToken",
  refreshToken: "refreshToken",
  sessionToken: "sessionToken",
} as const;

const getStorage = () => (typeof window === "undefined" ? null : window.localStorage);

export const webTokenStorage: ApolloTokenStorage = {
  async getTokens() {
    const storage = getStorage();
    return {
      accessToken: storage?.getItem(keys.accessToken) ?? null,
      refreshToken: storage?.getItem(keys.refreshToken) ?? null,
      sessionToken: storage?.getItem(keys.sessionToken) ?? null,
    };
  },
  async storeTokens(tokens) {
    const storage = getStorage();
    if (!storage) return;
    storage.setItem(keys.accessToken, tokens.accessToken);
    storage.setItem(keys.refreshToken, tokens.refreshToken);
    if (tokens.sessionToken) storage.setItem(keys.sessionToken, tokens.sessionToken);
    else storage.removeItem(keys.sessionToken);
  },
  async clearAllData() {
    const storage = getStorage();
    if (!storage) return;
    storage.removeItem(keys.accessToken);
    storage.removeItem(keys.refreshToken);
    storage.removeItem(keys.sessionToken);
  },
};
