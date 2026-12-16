import { useState } from "react";
import { useMutation } from "@apollo/client";
import { COMPLETE_ONBOARDING, SKIP_ONBOARDING } from "../graphql/queries";
import type {
  CompleteOnboardingMutation,
  CompleteOnboardingMutationVariables,
  SkipOnboardingMutation,
  UserType,
} from "../graphql/generated/graphql";

export type OnboardingStepName = "welcome" | "preferences" | "interests" | "confirmation";

const steps: Array<{ name: OnboardingStepName; next?: OnboardingStepName; prev?: OnboardingStepName }> = [
  { name: "welcome", next: "preferences" },
  { name: "preferences", next: "interests", prev: "welcome" },
  { name: "interests", next: "confirmation", prev: "preferences" },
  { name: "confirmation", prev: "interests" },
];

type PartialUserUpdate = Partial<Omit<UserType, "profile">> & {
  profile?: Partial<NonNullable<UserType["profile"]>> | null;
};

interface OnboardingFlowOptions {
  routeStep: string | undefined;
  locationPermissionGranted: boolean;
  locationName: string | null | undefined;
  location: { coords?: { latitude: number; longitude: number } } | null | undefined;
  toggleLocationPermission: (enabled: boolean) => void;
  requestNotificationPermission: (enabled: boolean) => Promise<boolean>;
  updateUser: (user: PartialUserUpdate) => void;
  navigate: (path: string, mode?: "push" | "replace") => void;
  onError?: (action: "skip" | "complete", error: unknown, retry?: () => void) => void;
}

export function useOnboardingFlow({
  routeStep,
  locationPermissionGranted,
  locationName,
  location,
  toggleLocationPermission,
  requestNotificationPermission,
  updateUser,
  navigate,
  onError,
}: OnboardingFlowOptions) {
  const [emailPermissionGranted, setEmailPermissionGranted] = useState(false);
  const [notificationPermissionGranted, setNotificationPermissionGranted] = useState(false);
  const [skipMutation, { loading: skipOnboardingMutationLoading }] = useMutation<SkipOnboardingMutation>(SKIP_ONBOARDING);
  const [completeMutation] = useMutation<CompleteOnboardingMutation, CompleteOnboardingMutationVariables>(COMPLETE_ONBOARDING);

  const stepName: OnboardingStepName =
    routeStep === "preferences" || routeStep === "interests" || routeStep === "confirmation"
      ? routeStep
      : "welcome";
  const stepConfig = steps.find((step) => step.name === stepName) ?? steps[0];
  const currentStep = steps.findIndex((step) => step.name === stepConfig.name) + 1;

  const skipOnboarding = async () => {
    try {
      const result = await skipMutation({ fetchPolicy: "network-only", errorPolicy: "all" });
      if (result.data?.skipOnboarding?.ok) {
        if (result.data.skipOnboarding.user) updateUser(result.data.skipOnboarding.user);
        navigate("/", "replace");
      } else {
        console.warn("Skip onboarding failed - ok was false or undefined");
      }
    } catch (error) {
      onError?.("skip", error);
    }
  };

  const toggleNotificationPermission = async (enabled: boolean) => {
    setNotificationPermissionGranted(enabled);
    if (!enabled) return;
    try {
      const granted = await requestNotificationPermission(true);
      if (!granted) setNotificationPermissionGranted(false);
    } catch (error) {
      setNotificationPermissionGranted(false);
      onError?.("complete", error);
    }
  };

  const nextStep = async () => {
    if (stepConfig.name === "confirmation") {
      navigate("/", "replace");
      return;
    }
    if (!stepConfig.next) return;
    if (stepConfig.next !== "confirmation") {
      navigate(stepConfig.next === "welcome" ? "/onboarding/" : `/onboarding/${stepConfig.next}`);
      return;
    }
    try {
      const result = await completeMutation({
        variables: {
          allowLocationSharing: locationPermissionGranted,
          locationName,
          location: location?.coords
            ? [location.coords.latitude, location.coords.longitude]
            : null,
          allowEmailNotifications: emailPermissionGranted,
          allowPushNotifications: notificationPermissionGranted,
        },
      });
      if (result.data?.completeOnboarding?.ok) {
        if (result.data.completeOnboarding.user) updateUser(result.data.completeOnboarding.user);
        navigate("/onboarding/confirmation");
      }
    } catch (error) {
      onError?.("complete", error, nextStep);
    }
  };

  const prevStep = () => {
    if (stepConfig.prev) {
      navigate(stepConfig.prev === "welcome" ? "/onboarding/" : `/onboarding/${stepConfig.prev}`);
    }
  };

  return {
    currentStep,
    totalSteps: steps.length,
    locationPermissionGranted,
    emailPermissionGranted,
    notificationPermissionGranted,
    skipOnboardingMutationLoading,
    toggleLocationPermission,
    toggleNotificationPermission,
    toggleEmailPermission: setEmailPermissionGranted,
    nextStep,
    prevStep,
    skipOnboarding,
  };
}
