import React, { useMemo, useState } from "react";
import { getGroupedInterests } from "@shared/utils/interests";
import styles from "./OnboardingPage.module.css";

type OnboardingStep = "interests" | "preferences" | "done";

interface OnboardingPageProps {
  step?: OnboardingStep;
}

const preferenceOptions = [
  {
    id: "location",
    title: "Use location",
    copy: "Let Pursuit tune nearby recommendations.",
  },
  {
    id: "notifications",
    title: "Event reminders",
    copy: "Get timely nudges for events you saved or joined.",
  },
  {
    id: "personalized",
    title: "Personalized picks",
    copy: "Use your interests to shape your Discover feed.",
  },
] as const;

export const OnboardingPage: React.FC<OnboardingPageProps> = ({
  step = "interests",
}) => {
  const groupedInterests = useMemo(() => getGroupedInterests(), []);
  const [selectedInterests, setSelectedInterests] = useState<Set<string>>(
    () => new Set(),
  );
  const [enabledPrefs, setEnabledPrefs] = useState<Set<string>>(
    () => new Set(["personalized"]),
  );
  const selectedCount = selectedInterests.size;

  const toggleInterest = (interestId: string) => {
    setSelectedInterests((current) => {
      const next = new Set(current);
      if (next.has(interestId)) {
        next.delete(interestId);
      } else {
        next.add(interestId);
      }
      return next;
    });
  };

  const togglePreference = (preferenceId: string) => {
    setEnabledPrefs((current) => {
      const next = new Set(current);
      if (next.has(preferenceId)) {
        next.delete(preferenceId);
      } else {
        next.add(preferenceId);
      }
      return next;
    });
  };

  if (step === "done") {
    return (
      <main className={styles.page}>
        <section className={`${styles.shell} ${styles.done}`}>
          <div>
            <p className={styles.kicker}>Ready</p>
            <h1 className={styles.doneTitle}>
              Your guide is tuned. Let’s open the city.
            </h1>
            <p className={styles.doneCopy}>
              Pursuit will start with events that match your taste and timing.
            </p>
            <a className={styles.primaryButton} href="/discover">
              Open Discover
            </a>
          </div>
        </section>
      </main>
    );
  }

  if (step === "preferences") {
    return (
      <main className={styles.page}>
        <section className={styles.shell}>
          <div className={styles.topBar}>
            <div>
              <p className={styles.kicker}>Step 3 of 4</p>
              <h1 className={styles.title}>Set your permissions.</h1>
              <p className={styles.copy}>
                Keep these lightweight. You can change them later from Settings.
              </p>
            </div>
            <a className={styles.skipButton} href="/onboarding/confirmation">
              Skip
            </a>
          </div>
          <div className={styles.sheet}>
            <div className={styles.toggleList}>
              {preferenceOptions.map((option) => {
                const selected = enabledPrefs.has(option.id);
                return (
                  <button
                    key={option.id}
                    className={`${styles.toggle} ${selected ? styles.toggleSelected : ""}`}
                    type="button"
                    onClick={() => togglePreference(option.id)}
                    aria-pressed={selected}
                  >
                    <span>
                      <span className={styles.toggleTitle}>{option.title}</span>
                      <span className={styles.toggleCopy}>{option.copy}</span>
                    </span>
                    <span className={styles.switch} aria-hidden="true" />
                  </button>
                );
              })}
            </div>
            <div className={styles.footer}>
              <a className={styles.secondaryButton} href="/onboarding/interests">
                Back
              </a>
              <div className={styles.progress} aria-hidden="true">
                <div className={`${styles.progressFill} ${styles.progressThreeQuarter}`} />
              </div>
              <a className={styles.primaryButton} href="/onboarding/confirmation">
                Continue
              </a>
            </div>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className={styles.page}>
      <section className={styles.shell}>
        <div className={styles.topBar}>
          <div>
            <p className={styles.kicker}>Step 2 of 4</p>
            <h1 className={styles.title}>Tune your cultural guide.</h1>
            <p className={styles.copy}>
              Pick at least three interests so Pursuit can shape your first
              Discover feed.
            </p>
          </div>
          <a className={styles.skipButton} href="/onboarding/preferences">
            Skip
          </a>
        </div>
        <div className={styles.sheet}>
          {Object.entries(groupedInterests).map(([category, interests]) => (
            <div className={styles.interestGroup} key={category}>
              <h2 className={styles.groupTitle}>{category}</h2>
              <div className={styles.pillGrid}>
                {interests.map((interest) => {
                  const selected = selectedInterests.has(interest.id);
                  return (
                    <button
                      key={interest.id}
                      className={`${styles.pill} ${selected ? styles.pillSelected : ""}`}
                      type="button"
                      onClick={() => toggleInterest(interest.id)}
                      aria-pressed={selected}
                    >
                      <span aria-hidden="true">{interest.emoji}</span>
                      {interest.name}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
          <div className={styles.footer}>
            <a className={styles.secondaryButton} href="/get-started">
              Back
            </a>
            <div className={styles.progress} aria-hidden="true">
              <div className={`${styles.progressFill} ${styles.progressHalf}`} />
            </div>
            <a
              className={styles.primaryButton}
              href={selectedCount >= 3 ? "/onboarding/preferences" : undefined}
              aria-disabled={selectedCount < 3}
            >
              Continue
            </a>
          </div>
        </div>
      </section>
    </main>
  );
};
