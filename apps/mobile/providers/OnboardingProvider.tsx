import { useRouter, useSegments } from "expo-router";
import React, { createContext } from "react";
import * as Notifications from "expo-notifications";
import { Alert } from "react-native";
import { useAuth } from "./AuthProvider";
import { useOnboardingFlow } from "@shared/hooks/useOnboardingFlow";
import { useLocationPermission } from "hooks/useLocation";

type OnboardingContextType = ReturnType<typeof useOnboardingFlow>;
const OnboardingContext = createContext<OnboardingContextType | undefined>(undefined);

export const useOnboarding = () => {
  const context = React.useContext(OnboardingContext);
  if (!context) throw new Error("useOnboarding must be used within an OnboardingProvider");
  return context;
};

const OnboardingProvider = ({ children }: { children: React.ReactNode }) => {
  const router = useRouter();
  const segments = useSegments();
  const { updateUser } = useAuth();
  const {
    locationPermissionGranted,
    location,
    locationName,
    toggleLocationPermission,
  } = useLocationPermission();

  const flow = useOnboardingFlow({
    routeStep: segments[segments.length - 1],
    locationPermissionGranted,
    locationName,
    location,
    toggleLocationPermission,
    requestNotificationPermission: async () => {
      const result = await Notifications.requestPermissionsAsync();
      return result.status === "granted";
    },
    updateUser,
    navigate: (path, mode) => {
      if (mode === "replace") router.replace(path as never);
      else router.push(path as never);
    },
    onError: (action, error, retry) => {
      console.error(`Onboarding ${action} error:`, error);
      if (action === "complete" && retry) {
        Alert.alert("Error", "There was an issue completing onboarding. Please try again.", [
          { text: "Retry", onPress: retry },
          { text: "Cancel Onboarding", onPress: () => router.push("/" as never) },
        ]);
      } else {
        Alert.alert(
          "Error",
          action === "skip"
            ? "There was an issue skipping onboarding. Please try again later."
            : "Unable to request notification permission. Please try again later.",
        );
      }
    },
  });

  return <OnboardingContext.Provider value={flow}>{children}</OnboardingContext.Provider>;
};

export default OnboardingProvider;
