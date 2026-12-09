import React, { useEffect, useState } from "react";
import { VoteDirectionEnum } from "@shared/graphql/generated/graphql";
import {
  getVoterSessionStorageKey,
  hasCompletedStack,
  useCastVote,
  useCreateVoterSession,
  useGroupPlanByShareToken,
} from "@shared/hooks";
import { SwipeStackWeb } from "@web/components/SwipeStackWeb";
import styles from "./VotePage.module.css";

interface VotePageProps {
  shareToken: string;
}

export const VotePage: React.FC<VotePageProps> = ({ shareToken }) => {
  const [sessionToken, setSessionToken] = useState<string | null>(null);
  const [hasJoined, setHasJoined] = useState(false);
  const [completedLocal, setCompletedLocal] = useState(false);
  const [voterName, setVoterName] = useState("");
  const { createSession } = useCreateVoterSession();
  const { castVote } = useCastVote(sessionToken);
  const { groupPlan, loading, error, refetch } = useGroupPlanByShareToken(
    shareToken,
    sessionToken,
  );
  const completed =
    completedLocal ||
    (groupPlan?.myVoterSession?.hasCompletedStack ??
      hasCompletedStack([], [], groupPlan?.bucketEvents.length ?? 0));

  useEffect(() => {
    const storageKey = getVoterSessionStorageKey(shareToken);
    const existingToken = window.localStorage.getItem(storageKey);
    if (existingToken) {
      setSessionToken(existingToken);
      setHasJoined(true);
    }
  }, [shareToken]);

  const handleVote = async (
    bucketEventId: string,
    direction: VoteDirectionEnum,
  ) => {
    await castVote(bucketEventId, direction);
    await refetch();
  };

  const joinVote = async (submitEvent: React.FormEvent<HTMLFormElement>) => {
    submitEvent.preventDefault();
    const session = await createSession(shareToken, voterName.trim());
    if (session?.sessionToken) {
      window.localStorage.setItem(getVoterSessionStorageKey(shareToken), session.sessionToken);
      setSessionToken(session.sessionToken);
      setHasJoined(true);
    }
  };

  return (
    <div className={styles.page}>
      <header className={styles.topBar}>
        <a className={styles.logo} href="https://pursuitapp.co.ke">
          pursuit
        </a>
        <a className={styles.appLink} href="pursuit://">
          Get the app
        </a>
      </header>
      <main className={styles.content}>
        {loading && <p className={styles.stateText}>Loading vote...</p>}
        {error && <p className={styles.stateText}>Failed to load this vote.</p>}
        {!loading && !error && !groupPlan && (
          <p className={styles.stateText}>This voting link was not found.</p>
        )}
        {groupPlan && (
          <>
            <h1 className={styles.title}>{groupPlan.displayName ?? groupPlan.name}</h1>
            <p className={styles.meta}>
              Created by {groupPlan.creator.fullName ?? groupPlan.creator.firstName} ·{" "}
              {groupPlan.bucketEvents.length} events
            </p>

            {!hasJoined ? (
              <form className={styles.joinCard} onSubmit={joinVote}>
                <p className={styles.promptTitle}>Join this vote</p>
                <p className={styles.promptCopy}>
                  Add your name so friends know who voted, then swipe through
                  each event.
                </p>
                <input
                  className={styles.input}
                  value={voterName}
                  onChange={(event) => setVoterName(event.target.value)}
                  placeholder="Your name"
                />
                <button className={styles.button} type="submit">
                  Start voting
                </button>
              </form>
            ) : !completed ? (
              <>
                <SwipeStackWeb
                  bucketEvents={groupPlan.bucketEvents}
                  mode="open"
                  onVote={handleVote}
                  voteDirections={{
                    interested: VoteDirectionEnum.Interested,
                    skip: VoteDirectionEnum.Skip,
                  }}
                  onDone={() => setCompletedLocal(true)}
                />
              </>
            ) : (
              <div className={styles.doneCard}>
                <p className={styles.doneMark} aria-hidden="true">
                  ✓
                </p>
                <h2 className={styles.doneTitle}>All Done!</h2>
                <p className={styles.promptCopy}>
                  Your votes are in. The group can close voting when everyone
                  has had their say.
                </p>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
};
