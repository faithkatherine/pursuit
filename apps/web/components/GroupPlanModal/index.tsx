import React, { useEffect, useRef } from "react";
import {
  GroupPlansGroupPlanStatusChoices,
  VoteDirectionEnum,
  type GroupPlanInfoFragment,
} from "@shared/graphql/generated/graphql";
import { PlanCardWeb } from "@web/components/PlanCardWeb";
import { SwipeStackWeb } from "@web/components/SwipeStackWeb";
import styles from "./GroupPlanModal.module.css";

interface GroupPlanModalProps {
  plan: GroupPlanInfoFragment;
  onClose: () => void;
  onStartVoting?: () => void;
  onVote?: (bucketEventId: string, direction: VoteDirectionEnum) => void;
}

const statusCopy: Record<GroupPlansGroupPlanStatusChoices, string> = {
  [GroupPlansGroupPlanStatusChoices.Draft]: "Preview the shortlist before sharing it.",
  [GroupPlansGroupPlanStatusChoices.Open]: "Vote on each event to help the group choose.",
  [GroupPlansGroupPlanStatusChoices.Closed]: "Voting is closed. Here are the results.",
};

export const GroupPlanModal: React.FC<GroupPlanModalProps> = ({
  plan,
  onClose,
  onStartVoting,
  onVote,
}) => {
  const sheetRef = useRef<HTMLDivElement>(null);
  const isDraft = plan.status === GroupPlansGroupPlanStatusChoices.Draft;
  const isOpen = plan.status === GroupPlansGroupPlanStatusChoices.Open;

  useEffect(() => {
    sheetRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div className={styles.overlay} role="presentation" onMouseDown={onClose}>
      <section
        ref={sheetRef}
        className={styles.sheet}
        role="dialog"
        aria-modal="true"
        aria-labelledby="group-plan-modal-title"
        tabIndex={-1}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className={styles.header}>
          <div>
            <p className={styles.eyebrow}>{plan.status}</p>
            <h2 className={styles.title} id="group-plan-modal-title">
              {plan.displayName ?? plan.name}
            </h2>
            <p className={styles.subtitle}>{statusCopy[plan.status]}</p>
          </div>
          <button
            className={styles.closeButton}
            type="button"
            onClick={onClose}
            aria-label="Close group plan"
          >
            ×
          </button>
        </header>

        {isDraft ? (
          <>
            <ul className={styles.eventList}>
              {plan.bucketEvents.map((bucketEvent) => (
                <li className={styles.eventListItem} key={bucketEvent.id}>
                  {bucketEvent.event.image ? (
                    <img src={bucketEvent.event.image} alt={bucketEvent.event.name} />
                  ) : (
                    <span className={styles.eventPlaceholder} aria-hidden="true">
                      ◫
                    </span>
                  )}
                  <div>
                    <p className={styles.eventName}>{bucketEvent.event.name}</p>
                    <p className={styles.eventMeta}>
                      {bucketEvent.event.locationName ?? "TBA"}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
            <div className={styles.actions}>
              <button className={styles.primaryButton} type="button" onClick={onStartVoting}>
                Start Voting
              </button>
            </div>
          </>
        ) : isOpen && !plan.myVoterSession?.hasCompletedStack ? (
          <SwipeStackWeb
            bucketEvents={plan.bucketEvents}
            mode="open"
            onVote={onVote}
            voteDirections={{
              interested: VoteDirectionEnum.Interested,
              skip: VoteDirectionEnum.Skip,
            }}
          />
        ) : (
          <div className={styles.results}>
            {plan.bucketEvents.map((bucketEvent, index) => (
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
      </section>
    </div>
  );
};
