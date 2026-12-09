import { useMutation, useQuery } from "@apollo/client";
import {
  CAST_VOTE,
  CREATE_VOTER_SESSION,
  GET_GROUP_PLAN,
  GET_GROUP_PLAN_BY_SHARE_TOKEN,
  GET_MY_GROUP_PLANS,
  GET_PAST_PLANS,
  GET_SAVED_EVENTS,
  GET_UPCOMING_PLANS,
} from "@shared/graphql/queries";
import type {
  CastVoteMutation,
  CastVoteMutationVariables,
  CreateVoterSessionMutation,
  CreateVoterSessionMutationVariables,
  GetGroupPlanByShareTokenQuery,
  GetGroupPlanByShareTokenQueryVariables,
  GetGroupPlanQuery,
  GetGroupPlanQueryVariables,
  GetMyGroupPlansQuery,
  GetPastPlansQuery,
  GetPastPlansQueryVariables,
  GetSavedEventsQuery,
  GetSavedEventsQueryVariables,
  GetUpcomingPlansQuery,
  GetUpcomingPlansQueryVariables,
  VoteDirectionEnum,
} from "@shared/graphql/generated/graphql";

const ITEMS_PER_PAGE = 5;

type MyPlansTab = "upcoming" | "past" | "saved";

export const useMyPlans = (tab: MyPlansTab, page = 1, limit = ITEMS_PER_PAGE) => {
  const offset = (page - 1) * limit;
  const upcoming = useQuery<GetUpcomingPlansQuery, GetUpcomingPlansQueryVariables>(
    GET_UPCOMING_PLANS,
    {
      variables: { offset, limit },
      skip: tab !== "upcoming",
      fetchPolicy: "cache-and-network",
      notifyOnNetworkStatusChange: true,
    },
  );
  const past = useQuery<GetPastPlansQuery, GetPastPlansQueryVariables>(
    GET_PAST_PLANS,
    {
      variables: { offset, limit },
      skip: tab !== "past",
      fetchPolicy: "cache-and-network",
      notifyOnNetworkStatusChange: true,
    },
  );
  const saved = useQuery<GetSavedEventsQuery, GetSavedEventsQueryVariables>(
    GET_SAVED_EVENTS,
    {
      variables: { offset, limit },
      skip: tab !== "saved",
      fetchPolicy: "cache-and-network",
      notifyOnNetworkStatusChange: true,
    },
  );

  if (tab === "past") {
    return {
      events: past.data?.pastPlans?.events ?? [],
      totalCount: past.data?.pastPlans?.totalCount ?? 0,
      loading: past.loading,
      error: past.error,
      refetch: past.refetch,
    };
  }

  if (tab === "saved") {
    return {
      events: saved.data?.savedEvents?.events ?? [],
      totalCount: saved.data?.savedEvents?.totalCount ?? 0,
      loading: saved.loading,
      error: saved.error,
      refetch: saved.refetch,
    };
  }

  return {
    events: upcoming.data?.upcomingPlans?.events ?? [],
    totalCount: upcoming.data?.upcomingPlans?.totalCount ?? 0,
    loading: upcoming.loading,
    error: upcoming.error,
    refetch: upcoming.refetch,
  };
};

export const useMyGroupPlans = () => {
  const { data, loading, error, refetch } =
    useQuery<GetMyGroupPlansQuery>(GET_MY_GROUP_PLANS, {
      fetchPolicy: "cache-and-network",
    });

  return {
    groupPlans: data?.myGroupPlans ?? [],
    loading,
    error,
    refetch,
  };
};

export const useGroupPlan = (id?: string) => {
  const { data, loading, error, refetch } = useQuery<
    GetGroupPlanQuery,
    GetGroupPlanQueryVariables
  >(GET_GROUP_PLAN, {
    variables: { id: id ?? "" },
    skip: !id,
    fetchPolicy: "cache-and-network",
  });

  return {
    groupPlan: data?.groupPlan,
    loading,
    error,
    refetch,
  };
};

export const useGroupPlanByShareToken = (
  shareToken?: string,
  sessionToken?: string | null,
) => {
  const { data, loading, error, refetch } = useQuery<
    GetGroupPlanByShareTokenQuery,
    GetGroupPlanByShareTokenQueryVariables
  >(GET_GROUP_PLAN_BY_SHARE_TOKEN, {
    variables: { shareToken: shareToken ?? "" },
    skip: !shareToken,
    fetchPolicy: "cache-and-network",
    context: {
      headers: {
        "X-Voter-Session-Token": sessionToken ?? "",
      },
    },
  });

  return {
    groupPlan: data?.groupPlanByShareToken,
    loading,
    error,
    refetch,
  };
};

export const useCreateVoterSession = () => {
  const [createSession, { loading, error }] = useMutation<
    CreateVoterSessionMutation,
    CreateVoterSessionMutationVariables
  >(CREATE_VOTER_SESSION);

  return {
    createSession: async (shareToken: string, voterName?: string) => {
      const result = await createSession({
        variables: { shareToken, voterName },
      });
      return result.data?.createVoterSession?.voterSession ?? null;
    },
    loading,
    error,
  };
};

export const useCastVote = (sessionToken?: string | null) => {
  const [castVote, { loading, error }] = useMutation<
    CastVoteMutation,
    CastVoteMutationVariables
  >(CAST_VOTE, {
    refetchQueries: ["GetGroupPlanByShareToken"],
  });

  return {
    castVote: async (
      groupPlanEventId: string,
      direction: VoteDirectionEnum,
    ) => {
      if (!sessionToken) {
        throw new Error("No voter session token found");
      }

      const result = await castVote({
        variables: {
          groupPlanEventId,
          sessionToken,
          direction,
        },
      });
      return result.data?.castVote?.vote ?? null;
    },
    loading,
    error,
  };
};
