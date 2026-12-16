import { Alert } from "react-native";
import { useGoingToggleLogic } from "@shared/hooks/useEventToggles";

export const useGoingToggle = (eventId: string, initialIsGoing: boolean) =>
  useGoingToggleLogic(eventId, initialIsGoing, (_error, retry) => {
    Alert.alert("Couldn't update status", "Something went wrong. Please try again.", [
      { text: "Retry", onPress: retry },
      { text: "Cancel", style: "cancel" },
    ]);
  });
