import React from "react";
import {
  GroupPlansGroupPlanStatusChoices,
  VoteDirectionEnum,
} from "@shared/graphql/generated/graphql";
import { useGroupPlan } from "@shared/hooks";
import { PlanCardWeb } from "@web/components/PlanCardWeb";
import { SwipeStackWeb } from "@web/components/SwipeStackWeb";
import { PlansLayout } from "@web/layouts/PlansLayout";
import styles from "./GroupPlanDetailPage.module.css";

interface GroupPlanDetailPageProps {
  id: string;
}

export const GroupPlanDetailPage: React.FC<GroupPlanDetailPageProps> = ({ id }) => {
  const { groupPlan, loading, error } = useGroupPlan(id);

  const handleDraftBrowseVote = (
    _bucketEventId: string,
    _direction: VoteDirectionEnum,
  ) => {
    return undefined;
  };

  return (
    <PlansLayout>
      {loading && <p className={styles.stateText}>Loading group plan...</p>}
      {error && <p className={styles.stateText}>Failed to load this group plan.</p>}
      {!loading && !error && !groupPlan && (
        <p className={styles.stateText}>Group plan not found.</p>
      )}
      {groupPlan && (
        <div className={styles.page}>
          <div className={styles.topBar}>
            <a className={styles.backLink} href="/plans/group">
              ← Back
            </a>
            <button className={styles.shareButton} type="button">
              Share
            </button>
          </div>
          <header>
            <span className={styles.status}>{groupPlan.status}</span>
            <h1 className={styles.title}>{groupPlan.displayName ?? groupPlan.name}</h1>
            <p className={styles.meta}>{groupPlan.bucketEvents.length} events</p>
          </header>

          {groupPlan.status === GroupPlansGroupPlanStatusChoices.Draft && (
            <>
              <SwipeStackWeb
                bucketEvents={groupPlan.bucketEvents}
                mode="draft"
                onVote={handleDraftBrowseVote}
              />
              <div className={styles.actions}>
                <button className={styles.primaryButton} type="button">
                  Start Voting
                </button>
              </div>
            </>
          )}

          {groupPlan.status === GroupPlansGroupPlanStatusChoices.Open &&
            !groupPlan.myVoterSession?.hasCompletedStack && (
              <SwipeStackWeb
                bucketEvents={groupPlan.bucketEvents}
                mode="open"
                voteDirections={{
                  interested: VoteDirectionEnum.Interested,
                  skip: VoteDirectionEnum.Skip,
                }}
              />
            )}

          {(groupPlan.status === GroupPlansGroupPlanStatusChoices.Closed ||
            groupPlan.myVoterSession?.hasCompletedStack) && (
            <div className={styles.results}>
              {groupPlan.bucketEvents.map((bucketEvent, index) => (
                <PlanCardWeb
                  key={bucketEvent.id}
                  event={bucketEvent.event}
                  variant="voting"
                  interestedCount={bucketEvent.interestedCount}
                  voters={bucketEvent.voters}
                  isWinner={index === 0}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </PlansLayout>
  );
};
