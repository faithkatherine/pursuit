import React from "react";
import type { GetMyGroupPlansQuery } from "@shared/graphql/generated/graphql";
import styles from "./GroupPlanCardWeb.module.css";

type GroupPlanSummary = NonNullable<GetMyGroupPlansQuery["myGroupPlans"]>[number];

interface GroupPlanCardWebProps {
  plan: GroupPlanSummary;
  onOpen?: (plan: GroupPlanSummary) => void;
}

const getStatusClassName = (status: string) => {
  if (status === "OPEN") {
    return styles.open;
  }

  if (status === "CLOSED") {
    return styles.closed;
  }

  return styles.draft;
};

export const GroupPlanCardWeb: React.FC<GroupPlanCardWebProps> = ({
  plan,
  onOpen,
}) => {
  const eventCount = plan.bucketEvents.length;
  const firstThreeEvents = plan.bucketEvents.slice(0, 3);

  return (
    <button
      className={styles.groupCard}
      type="button"
      onClick={() => onOpen?.(plan)}
      aria-label={`Open ${plan.displayName ?? plan.name}`}
    >
      <div className={styles.imageStrip} aria-hidden="true">
        {firstThreeEvents.map((bucketEvent, index) => (
          <span
            key={bucketEvent.id}
            className={`${styles.thumb} ${styles[`thumb${index}`]}`}
          >
            {bucketEvent.event?.image ? (
              <img src={bucketEvent.event.image} alt="" />
            ) : (
              <span className={styles.placeholder}>◫</span>
            )}
          </span>
        ))}
        {eventCount > 3 && (
          <span className={styles.moreBadge}>+{eventCount - 3}</span>
        )}
      </div>
      <div>
        <h3 className={styles.name}>{plan.displayName ?? plan.name}</h3>
        <div className={styles.meta}>
          <span>{eventCount} events</span>
          <span
            className={`${styles.statusBadge} ${getStatusClassName(plan.status)}`}
          >
            {plan.status}
          </span>
        </div>
      </div>
      <span className={styles.chevron} aria-hidden="true">
        ›
      </span>
    </button>
  );
};
