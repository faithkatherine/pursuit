import { Alert } from "react-native";
import { useSaveToggleLogic } from "@shared/hooks/useEventToggles";

export const useSaveToggle = (eventId: string, initialSaved: boolean) =>
  useSaveToggleLogic(eventId, initialSaved, (_error, retry) => {
    Alert.alert("Couldn't save event", "Something went wrong. Please try again.", [
      { text: "Retry", onPress: retry },
      { text: "Cancel", style: "cancel" },
    ]);
  });
