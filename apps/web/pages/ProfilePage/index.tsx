import React from "react";
import { useSavedEvents } from "@shared/hooks";
import { RecommendationCardWeb } from "@web/components/RecommendationCardWeb";
import { PlansLayout } from "@web/layouts/PlansLayout";
import styles from "./ProfilePage.module.css";

export const ProfilePage: React.FC = () => {
  const { savedEvents, loading, error } = useSavedEvents(0, 4);

  return (
    <PlansLayout activeItem="me" variant="warm">
      <main className={styles.page}>
        <section className={styles.header}>
          <div className={styles.avatar} aria-hidden="true">
            F
          </div>
          <div>
            <p className={styles.kicker}>Profile</p>
            <h1 className={styles.title}>Your Pursuit</h1>
            <p className={styles.copy}>
              Manage the events you save, the plans you join, and the settings
              that shape your city guide.
            </p>
          </div>
        </section>

        <section className={styles.statsGrid} aria-label="Profile overview">
          <div className={styles.statCard}>
            <span className={styles.statValue}>{savedEvents.length}</span>
            <span className={styles.statLabel}>Saved events</span>
          </div>
          <div className={styles.statCard}>
            <span className={styles.statValue}>0</span>
            <span className={styles.statLabel}>Tickets</span>
          </div>
          <div className={styles.statCard}>
            <span className={styles.statValue}>0</span>
            <span className={styles.statLabel}>Group plans</span>
          </div>
        </section>

        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Saved lately</h2>
            <a className={styles.sectionLink} href="/plans">
              View all
            </a>
          </div>
          {loading && <p className={styles.stateText}>Loading saved events...</p>}
          {error && <p className={styles.stateText}>Failed to load saved events.</p>}
          {!loading && !error && savedEvents.length === 0 && (
            <p className={styles.stateText}>
              Saved events will appear here once you start collecting ideas.
            </p>
          )}
          {!loading && !error && savedEvents.length > 0 && (
            <div className={styles.savedGrid}>
              {savedEvents.map((event) => (
                <RecommendationCardWeb
                  key={event.id}
                  event={event}
                  onPress={() => {
                    window.location.href = `/events/${event.id}`;
                  }}
                />
              ))}
            </div>
          )}
        </section>

        <section className={styles.settingsGrid} aria-label="Profile settings">
          <a className={styles.settingCard} href="/onboarding/interests">
            <span className={styles.settingTitle}>Interests</span>
            <span className={styles.settingCopy}>Retune your recommendations</span>
          </a>
          <a className={styles.settingCard} href="/onboarding/preferences">
            <span className={styles.settingTitle}>Preferences</span>
            <span className={styles.settingCopy}>Location, reminders, and personalization</span>
          </a>
          <a className={styles.settingCard} href="/auth/signin">
            <span className={styles.settingTitle}>Account</span>
            <span className={styles.settingCopy}>Sign in or switch account</span>
          </a>
        </section>
      </main>
    </PlansLayout>
  );
};
