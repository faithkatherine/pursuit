import React, { useMemo, useState } from "react";
import { useMyPlans } from "@shared/hooks";
import type { EventInfoFragment } from "@shared/graphql/generated/graphql";
import { PlanCardWeb } from "@web/components/PlanCardWeb";
import { RecommendationCardWeb } from "@web/components/RecommendationCardWeb";
import { PlansLayout } from "@web/layouts/PlansLayout";
import { GroupPlansPage } from "@web/pages/GroupPlansPage";
import styles from "./PlansPage.module.css";

type MyPlansTab = "upcoming" | "past" | "saved";
type Section = "my-plans" | "group-plans";

const ITEMS_PER_PAGE = 5;

const getStatus = (tab: MyPlansTab, event: EventInfoFragment) => {
  if (tab === "saved") {
    return "SAVED" as const;
  }

  if (tab === "past") {
    return event.hasConfirmedTicket ? "ATTENDED" : "WENT";
  }

  return event.hasConfirmedTicket ? "RSVP CONFIRMED" : "GOING";
};

export const PlansPage: React.FC = () => {
  const [section, setSection] = useState<Section>("my-plans");
  const [tab, setTab] = useState<MyPlansTab>("upcoming");
  const [page, setPage] = useState(1);
  const { events, totalCount, loading, error } = useMyPlans(tab, page, ITEMS_PER_PAGE);
  const totalPages = Math.max(1, Math.ceil(totalCount / ITEMS_PER_PAGE));
  const emptyCopy = useMemo(() => {
    if (tab === "past") {
      return "No past events yet. Events you've attended will show up here.";
    }

    if (tab === "saved") {
      return "Nothing saved yet. Save events you're interested in and they'll appear here.";
    }

    return "Nothing coming up. Events you're going to will appear here.";
  }, [tab]);

  if (section === "group-plans") {
    return (
      <PlansLayout>
        <div className={styles.header}>
          <div className={styles.sectionToggle} role="tablist" aria-label="Plans section">
            <button className={styles.tabButton} type="button" onClick={() => setSection("my-plans")}>
              My Plans
            </button>
            <button className={`${styles.tabButton} ${styles.tabButtonActive}`} type="button">
              Group Plans
            </button>
          </div>
        </div>
        <GroupPlansPage embedded />
      </PlansLayout>
    );
  }

  return (
    <PlansLayout>
      <div className={styles.header}>
        <div className={styles.sectionToggle} role="tablist" aria-label="Plans section">
          <button className={`${styles.tabButton} ${styles.tabButtonActive}`} type="button">
            My Plans
          </button>
          <button className={styles.tabButton} type="button" onClick={() => setSection("group-plans")}>
            Group Plans
          </button>
        </div>
        <div className={styles.tabs} role="tablist" aria-label="My plans tabs">
          {(["upcoming", "past", "saved"] as const).map((nextTab) => (
            <button
              key={nextTab}
              className={`${styles.tabButton} ${tab === nextTab ? styles.tabButtonActive : ""}`}
              type="button"
              onClick={() => {
                setTab(nextTab);
                setPage(1);
              }}
              aria-selected={tab === nextTab}
            >
              {nextTab}
            </button>
          ))}
        </div>
      </div>

      {loading && <p className={styles.stateText}>Loading plans...</p>}
      {error && <p className={styles.stateText}>Failed to load plans.</p>}
      {!loading && !error && events.length === 0 && (
        <p className={styles.stateText}>{emptyCopy}</p>
      )}
      {!loading && !error && events.length > 0 && (
        <>
          <div className={tab === "saved" ? styles.savedGrid : styles.list}>
            {events.map((event) => (
              tab === "saved" ? (
                <RecommendationCardWeb
                  key={event.id}
                  event={event}
                  variant="frosted"
                  useVariant
                  onPress={() => {
                    window.location.href = `/events/${event.id}`;
                  }}
                />
              ) : (
                <PlanCardWeb
                  key={event.id}
                  event={event}
                  variant="frosted"
                  userStatus={getStatus(tab, event)}
                  onOpen={() => {
                    window.location.href = `/events/${event.id}`;
                  }}
                />
              )
            ))}
          </div>
          <div className={styles.pagination}>
            <button
              className={styles.pagerButton}
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
            >
              Previous
            </button>
            <button
              className={styles.pagerButton}
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
            >
              Next
            </button>
          </div>
        </>
      )}
    </PlansLayout>
  );
};
