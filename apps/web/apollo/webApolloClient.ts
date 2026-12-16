import { createApolloClient } from "@shared/apollo";
import { webTokenStorage } from "@web/storage/webTokenStorage";

const getApiUrl = () => {
  const envUrl = process.env.EXPO_PUBLIC_API_URL;
  return envUrl && envUrl.length > 0 ? envUrl : "http://localhost:8000/graphql/";
};

export const webApolloClient = createApolloClient({
  uri: getApiUrl(),
  tokenStorage: webTokenStorage,
});
