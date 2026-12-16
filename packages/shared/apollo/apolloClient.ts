import { ApolloClient, from, createHttpLink, Observable } from "@apollo/client";
import { setContext } from "@apollo/client/link/context";
import { onError } from "@apollo/client/link/error";
import type { ApolloLink } from "@apollo/client";
import { createApolloCache } from "./fieldPolicies";

export interface ApolloTokenStorage {
  getTokens: () => Promise<{
    accessToken: string | null;
    refreshToken: string | null;
    sessionToken?: string | null;
  }>;
  storeTokens: (tokens: {
    accessToken: string;
    refreshToken: string;
    sessionToken?: string;
  }) => Promise<void>;
  clearAllData: () => Promise<void>;
}

interface CreateApolloClientOptions {
  uri: string;
  tokenStorage?: ApolloTokenStorage;
}

const refreshMutation = `
  mutation RefreshAccessToken($refreshToken: String!) {
    refreshAccessToken(refreshToken: $refreshToken) {
      ok
      accessToken
      refreshToken
      expiresIn
    }
  }
`;

export const refreshAccessToken = async (
  uri: string,
  tokenStorage: ApolloTokenStorage,
): Promise<string> => {
  try {
    const tokens = await tokenStorage.getTokens();
    if (!tokens.refreshToken) throw new Error("No refresh token available");

    const response = await fetch(uri, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query: refreshMutation,
        variables: { refreshToken: tokens.refreshToken },
      }),
    });
    if (!response.ok) throw new Error(`Token refresh request failed (${response.status})`);

    const result = await response.json();
    const payload = result.data?.refreshAccessToken;
    if (!payload?.ok || !payload.accessToken || !payload.refreshToken) {
      throw new Error("Token refresh failed");
    }

    await tokenStorage.storeTokens({
      accessToken: payload.accessToken,
      refreshToken: payload.refreshToken,
      sessionToken: tokens.sessionToken ?? undefined,
    });
    return payload.accessToken as string;
  } catch (error) {
    await tokenStorage.clearAllData();
    throw error;
  }
};

const isAuthenticationError = (errors: readonly any[] | undefined) =>
  errors?.some(
    (error) =>
      error.extensions?.code === "TOKEN_EXPIRED" ||
      error.extensions?.code === "NOT_AUTHENTICATED" ||
      error.message?.includes("Token has expired") ||
      error.message?.includes("Not authenticated"),
  ) ?? false;

const createErrorLink = (uri: string, tokenStorage?: ApolloTokenStorage): ApolloLink => {
  let refreshPromise: Promise<void> | undefined;

  return onError(({ graphQLErrors, networkError, operation, forward }) => {
    graphQLErrors?.forEach((error) => {
      console.error("[Apollo GraphQL error]", error.message);
    });
    if (networkError) console.error("[Apollo network error]", networkError);

    if (!tokenStorage || !isAuthenticationError(graphQLErrors)) return;

    if (!refreshPromise) {
      refreshPromise = refreshAccessToken(uri, tokenStorage)
        .then(() => undefined)
        .finally(() => { refreshPromise = undefined; });
    }

    return new Observable((observer) => {
      let subscription: { unsubscribe: () => void } | undefined;
      let cancelled = false;
      refreshPromise!
        .then(() => {
          if (cancelled) return;
          subscription = forward(operation).subscribe({
            next: (value) => observer.next(value),
            error: (error) => observer.error(error),
            complete: () => observer.complete(),
          });
        })
        .catch((error) => observer.error(error));

      return () => {
        cancelled = true;
        subscription?.unsubscribe();
      };
    });
  });
};

export const createApolloClient = ({ uri, tokenStorage }: CreateApolloClientOptions) => {
  const httpLink = createHttpLink({ uri });
  const authLink = setContext(async (_, { headers }) => {
    const token = tokenStorage ? (await tokenStorage.getTokens()).accessToken : null;
    return {
      headers: {
        ...headers,
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    };
  });
  const link = from([createErrorLink(uri, tokenStorage), authLink, httpLink]);
  const fetchPolicy = "cache-and-network" as const;

  return new ApolloClient({
    link,
    cache: createApolloCache(),
    defaultOptions: {
      watchQuery: {
        errorPolicy: "all",
        fetchPolicy,
        notifyOnNetworkStatusChange: true,
      },
      query: { errorPolicy: "all" },
    },
  });
};
