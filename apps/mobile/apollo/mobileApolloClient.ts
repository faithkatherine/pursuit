import { Platform } from "react-native";
import { createApolloClient } from "@shared/apollo";
import { clearAllData, getTokens, storeTokens } from "@mobile/utils/secureStorage";

const getApiUrl = () => {
  if (process.env.EXPO_PUBLIC_API_URL) return process.env.EXPO_PUBLIC_API_URL;
  if (Platform.OS === "android") return "http://10.0.2.2:8000/graphql/";
  return "http://localhost:8000/graphql/";
};

const apiUrl = getApiUrl();

console.log(`[Apollo Client] Platform: ${Platform.OS}, Using API URL: ${apiUrl}`);

export const client = createApolloClient({
  uri: apiUrl,
  tokenStorage: {
    getTokens,
    storeTokens,
    clearAllData,
  },
});
