import { ApolloLink } from "@apollo/client";
import { onError } from "@apollo/client/link/error";
import { setContext } from "@apollo/client/link/context";
import { createApolloClient } from "@shared/apollo/apolloClient";

const getApiUrl = () => {
  const envUrl = process.env.EXPO_PUBLIC_API_URL;
  return envUrl && envUrl.length > 0 ? envUrl : "http://localhost:8000/graphql/";
};

const authLink = setContext((_, { headers }) => {
  const token =
    typeof window === "undefined" ? null : window.localStorage.getItem("authToken");

  return {
    headers: {
      ...headers,
      ...(token ? { Authorization: `JWT ${token}` } : {}),
    },
  };
});

const errorLink = onError(({ graphQLErrors, networkError }) => {
  if (graphQLErrors) {
    graphQLErrors.forEach((error) => {
      console.error("[Web Apollo GraphQL error]", error.message);
    });
  }

  if (networkError) {
    console.error("[Web Apollo network error]", networkError);
  }
});

export const webApolloClient = createApolloClient({
  uri: getApiUrl(),
  authLink: authLink as ApolloLink,
  errorLink,
});
