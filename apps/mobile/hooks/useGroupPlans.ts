import {
  useCastVote as useSharedCastVote,
  useCreateVoterSession as useSharedCreateVoterSession,
  useGroupPlanByShareToken as useSharedGroupPlanByShareToken,
} from "@shared/hooks/usePlans";
import type { VoteDirectionEnum } from "@shared/graphql/generated/graphql";
import { useVoterSession } from "@mobile/providers/VoterSessionProvider";

export {
  useCreateGroupPlan,
  useMyGroupPlans,
  useGroupPlan,
  useAddEventToBucket,
  useRemoveEventFromBucket,
  useReorderBucketEvents,
  useUpdateGroupPlanName,
  useOpenGroupPlanForVoting,
  useCloseGroupPlan,
  useEventSuggestionsForGroupPlan,
} from "@shared/hooks/usePlans";

export const useGroupPlanByShareToken = (shareToken?: string) => {
  const { sessionToken } = useVoterSession();
  return useSharedGroupPlanByShareToken(shareToken, sessionToken);
};

export const useCreateVoterSession = () => {
  const { setSessionToken } = useVoterSession();
  const shared = useSharedCreateVoterSession();
  return {
    ...shared,
    createSession: async (shareToken: string, voterName?: string) => {
      const session = await shared.createSession(shareToken, voterName);
      if (session?.sessionToken) await setSessionToken(session.sessionToken);
      return session;
    },
  };
};

export const useCastVote = () => {
  const { sessionToken } = useVoterSession();
  const shared = useSharedCastVote(sessionToken);
  return {
    ...shared,
    castVote: (groupPlanEventId: string, direction: "INTERESTED" | "SKIP") =>
      shared.castVote(groupPlanEventId, direction as VoteDirectionEnum),
  };
};
