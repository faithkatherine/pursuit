import { useState } from "react";
import { useMutation } from "@apollo/client";
import { GET_UPCOMING_PLANS, MARK_GOING, UNMARK_GOING, SAVE_EVENT, UNSAVE_EVENT } from "../graphql/queries";
import type {
  MarkGoingMutation,
  SaveEventMutation,
  UnmarkGoingMutation,
  UnsaveEventMutation,
} from "../graphql/generated/graphql";

type ToggleErrorHandler = (error: unknown, retry: () => void) => void;

export const useGoingToggleLogic = (
  eventId: string,
  initialIsGoing: boolean,
  onError?: ToggleErrorHandler,
) => {
  const [isGoing, setIsGoing] = useState(initialIsGoing);
  const [processing, setProcessing] = useState(false);
  const [markGoing] = useMutation<MarkGoingMutation>(MARK_GOING);
  const [unmarkGoing] = useMutation<UnmarkGoingMutation>(UNMARK_GOING);

  const handleToggle = async () => {
    if (processing) return;
    setProcessing(true);
    const previousState = isGoing;
    setIsGoing(!previousState);

    try {
      if (previousState) {
        await unmarkGoing({
          variables: { id: eventId },
          update: (cache) => {
            const eventRef = cache.identify({ __typename: "EventType", id: eventId });
            cache.modify({
              fields: {
                upcomingPlans(existing: any = { ok: true, events: [] }) {
                  return { ...existing, events: (existing.events ?? []).filter((ref: any) => ref.__ref !== eventRef) };
                },
                pastPlans(existing: any = { ok: true, events: [] }) {
                  return { ...existing, events: (existing.events ?? []).filter((ref: any) => ref.__ref !== eventRef) };
                },
              },
            });
          },
        });
      } else {
        await markGoing({
          variables: { id: eventId },
          refetchQueries: [{ query: GET_UPCOMING_PLANS, variables: { offset: 0, limit: 50 } }],
          awaitRefetchQueries: false,
        });
      }
    } catch (error) {
      setIsGoing(previousState);
      onError?.(error, () => { void handleToggle(); });
    } finally {
      setProcessing(false);
    }
  };

  return { isGoing, processing, handleToggle };
};

export const useSaveToggleLogic = (
  eventId: string,
  initialSaved: boolean,
  onError?: ToggleErrorHandler,
) => {
  const [isSaved, setIsSaved] = useState(initialSaved);
  const [saving, setSaving] = useState(false);
  const [saveEvent] = useMutation<SaveEventMutation>(SAVE_EVENT);
  const [unsaveEvent] = useMutation<UnsaveEventMutation>(UNSAVE_EVENT);

  const handleSave = async () => {
    if (saving) return;
    setSaving(true);
    const previousState = isSaved;
    setIsSaved(!previousState);

    try {
      if (previousState) {
        await unsaveEvent({
          variables: { id: eventId },
          update: (cache) => {
            const eventRef = cache.identify({ __typename: "EventType", id: eventId });
            cache.modify({
              fields: {
                savedEvents(existing: any = { ok: true, events: [] }) {
                  return { ...existing, events: (existing.events ?? []).filter((ref: any) => ref.__ref !== eventRef) };
                },
              },
            });
          },
        });
      } else {
        await saveEvent({
          variables: { id: eventId },
          update: (cache) => {
            const eventRef = cache.identify({ __typename: "EventType", id: eventId });
            cache.modify({
              fields: {
                savedEvents(existing: any = { ok: true, events: [] }) {
                  const events = existing.events ?? [];
                  if (events.some((ref: any) => ref.__ref === eventRef)) return existing;
                  return { ...existing, events: [{ __ref: eventRef }, ...events] };
                },
              },
            });
          },
        });
      }
    } catch (error) {
      setIsSaved(previousState);
      onError?.(error, () => { void handleSave(); });
    } finally {
      setSaving(false);
    }
  };

  return { isSaved, saving, handleSave };
};
