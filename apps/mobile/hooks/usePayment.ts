import { usePayment as useSharedPayment } from "@shared/hooks/usePayment";
import { clearAllData, getTokens, storeTokens } from "@mobile/utils/secureStorage";

const graphqlUrl = process.env.EXPO_PUBLIC_API_URL || "http://localhost:8000/graphql/";
const apiBaseUrl = process.env.EXPO_PUBLIC_API_URL
  ? process.env.EXPO_PUBLIC_API_URL.replace(/\/graphql\/?$/, "")
  : "http://localhost:8000";

const mobileTokenStorage = { getTokens, storeTokens, clearAllData };

export const usePayment = () =>
  useSharedPayment({ apiBaseUrl, graphqlUrl, tokenStorage: mobileTokenStorage });

export type { PaymentState, PaymentStatus, TierSelection, UsePaymentReturn } from "@shared/hooks/usePayment";
