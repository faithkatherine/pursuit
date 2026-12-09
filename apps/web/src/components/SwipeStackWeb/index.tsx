import React, { useEffect, useMemo, useState } from "react";
import type {
  GroupPlanInfoFragment,
  VoteDirectionEnum,
} from "@shared/graphql/generated/graphql";
import styles from "./SwipeStackWeb.module.css";

type BucketEvent = GroupPlanInfoFragment["bucketEvents"][number];

interface SwipeStackWebProps {
  bucketEvents: BucketEvent[];
  mode: "draft" | "open";
  onVote?: (bucketEventId: string, direction: VoteDirectionEnum) => void;
  onDone?: () => void;
  voteDirections?: {
    interested: VoteDirectionEnum;
    skip: VoteDirectionEnum;
  };
}

export const SwipeStackWeb: React.FC<SwipeStackWebProps> = ({
  bucketEvents,
  mode,
  onVote,
  onDone,
  voteDirections,
}) => {
  const [index, setIndex] = useState(0);
  const [history, setHistory] = useState<number[]>([]);
  const visibleEvents = useMemo(
    () => bucketEvents.slice(index, index + 3),
    [bucketEvents, index],
  );
  const current = bucketEvents[index];
  const canGoBack = history.length > 0 || (mode === "draft" && index > 0);
  const canGoForward = mode === "draft" && index < bucketEvents.length - 1;

  const moveForward = () => {
    setIndex((currentIndex) => Math.min(bucketEvents.length - 1, currentIndex + 1));
  };

  const moveBack = () => {
    setHistory((currentHistory) => {
      const previous = currentHistory.at(-1);
      if (previous === undefined) {
        setIndex((currentIndex) => Math.max(0, currentIndex - 1));
        return currentHistory;
      }
      setIndex(previous);
      return currentHistory.slice(0, -1);
    });
  };

  const castVote = (direction: VoteDirectionEnum) => {
    if (!current) {
      return;
    }

    onVote?.(current.id, direction);
    setHistory((currentHistory) => [...currentHistory, index]);
    if (index >= bucketEvents.length - 1) {
      onDone?.();
      return;
    }
    setIndex((currentIndex) => currentIndex + 1);
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft") {
        if (mode === "draft") {
          moveBack();
        } else if (voteDirections) {
          castVote(voteDirections.skip);
        }
      }

      if (event.key === "ArrowRight") {
        if (mode === "draft") {
          moveForward();
        } else if (voteDirections) {
          castVote(voteDirections.interested);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  });

  if (bucketEvents.length === 0) {
    return <p className={styles.progress}>No events in this plan yet.</p>;
  }

  return (
    <div className={styles.stackShell}>
      <div className={styles.cardStack} aria-live="polite">
        {visibleEvents
          .map((bucketEvent, position) => ({ bucketEvent, position }))
          .reverse()
          .map(({ bucketEvent, position }) => (
            <article
              key={bucketEvent.id}
              className={styles.stackCard}
              data-position={position}
            >
              {bucketEvent.event.image ? (
                <img
                  className={styles.cardImage}
                  src={bucketEvent.event.image}
                  alt={bucketEvent.event.name}
                />
              ) : (
                <div className={styles.imageFallback} aria-hidden="true">
                  ◫
                </div>
              )}
              <div className={styles.cardOverlay}>
                <h3 className={styles.cardTitle}>{bucketEvent.event.name}</h3>
                <p className={styles.cardMeta}>
                  {new Date(bucketEvent.event.date).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </p>
              </div>
            </article>
          ))}
      </div>

      <div className={styles.controls}>
        {mode === "draft" ? (
          <>
            <button
              className={styles.controlButton}
              type="button"
              onClick={moveBack}
              disabled={!canGoBack}
              aria-label="Go to previous event"
            >
              ←
            </button>
            <button
              className={`${styles.controlButton} ${styles.primaryButton}`}
              type="button"
              onClick={moveForward}
              disabled={!canGoForward}
              aria-label="Go to next event"
            >
              →
            </button>
          </>
        ) : (
          <>
            <button
              className={styles.controlButton}
              type="button"
              onClick={moveBack}
              disabled={!canGoBack}
              aria-label="Undo last vote"
            >
              ↶
            </button>
            <button
              className={styles.controlButton}
              type="button"
              onClick={() => voteDirections && castVote(voteDirections.skip)}
              disabled={!voteDirections}
              aria-label={`Skip ${current?.event.name ?? "event"}`}
            >
              ×
            </button>
            <button
              className={`${styles.controlButton} ${styles.primaryButton}`}
              type="button"
              onClick={() => voteDirections && castVote(voteDirections.interested)}
              disabled={!voteDirections}
              aria-label={`Vote interested in ${current?.event.name ?? "event"}`}
            >
              ♥
            </button>
          </>
        )}
      </div>
      <p className={styles.progress}>
        Progress: {Math.min(index + 1, bucketEvents.length)} of {bucketEvents.length}
      </p>
    </div>
  );
};
