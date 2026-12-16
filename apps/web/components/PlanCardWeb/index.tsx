import React from "react";
import type { EventInfoFragment, VoterInfoType } from "@shared/graphql/generated/graphql";
import { formatEventDate } from "@shared/utils/date";
import { VoterAvatarRowWeb } from "@web/components/VoterAvatarWeb";
import styles from "./PlanCardWeb.module.css";

interface PlanCardWebProps {
  event: EventInfoFragment;
  userStatus?: "GOING" | "WENT" | "SAVED" | "ATTENDED" | "RSVP CONFIRMED";
  variant?: "default" | "frosted" | "voting";
  interestedCount?: number;
  voters?: VoterInfoType[];
  isWinner?: boolean;
  onOpen?: () => void;
}

const getRelativeDate = (date: string) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const eventDate = new Date(date);
  eventDate.setHours(0, 0, 0, 0);
  const diffDays = Math.ceil(
    (eventDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24),
  );

  if (diffDays > 0) {
    return `in ${diffDays} day${diffDays === 1 ? "" : "s"}`;
  }

  if (diffDays === 0) {
    return "today";
  }

  return undefined;
};

const getTime = (date: string) => {
  const formatted = formatEventDate(date);
  return typeof formatted === "object" ? formatted.formattedTime : "";
};

export const PlanCardWeb: React.FC<PlanCardWebProps> = ({
  event,
  userStatus,
  variant = "default",
  interestedCount = 0,
  voters = [],
  isWinner = false,
  onOpen,
}) => {
  const eventDate = new Date(event.date);
  const dayNumber = eventDate.getDate().toString();
  const month = eventDate.toLocaleDateString("en-US", { month: "short" }).toUpperCase();
  const dayName = eventDate.toLocaleDateString("en-US", { weekday: "long" });
  const relative = getRelativeDate(event.date);
  const category = event.category?.[0]?.name;
  const status = userStatus ?? (event.userStatus as PlanCardWebProps["userStatus"]) ?? "GOING";
  const className = [
    styles.card,
    variant === "frosted" ? styles.frosted : "",
    variant === "voting" ? styles.voting : "",
    isWinner ? styles.winner : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <article className={className}>
      {variant !== "voting" && (
        <div className={styles.dateColumn} aria-label={`${dayName}, ${month} ${dayNumber}`}>
          <span className={styles.dayNumber}>{dayNumber}</span>
          <span className={styles.month}>{month}</span>
          <span className={styles.dayName}>{dayName}</span>
          {relative && <span className={styles.relative}>{relative}</span>}
        </div>
      )}
      <div className={styles.cardBody}>
        {category && <span className={styles.category}>{category}</span>}
        <h3 className={styles.title}>{event.name}</h3>
        <p className={styles.meta}>
          {getTime(event.date)} · {event.locationName ?? "TBA"}
        </p>
        {variant === "voting" && (
          <div className={styles.voterRow}>
            <VoterAvatarRowWeb voters={voters} interestedCount={interestedCount} />
          </div>
        )}
        {variant !== "voting" && (
          <div className={styles.footer}>
            <span className={`${styles.badge} ${status === "SAVED" ? styles.savedBadge : ""}`}>
              {status}
            </span>
            <button className={styles.openButton} type="button" onClick={onOpen}>
              Open
            </button>
          </div>
        )}
      </div>
    </article>
  );
};
