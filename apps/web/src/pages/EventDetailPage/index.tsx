import React from "react";
import { useEvent } from "@shared/hooks";
import { formatEventDate } from "@shared/utils/date";
import { PlansLayout } from "@web/layouts/PlansLayout";
import styles from "./EventDetailPage.module.css";

interface EventDetailPageProps {
  id: string;
}

const getDateText = (date: string) => {
  const formatted = formatEventDate(date);
  return typeof formatted === "string"
    ? formatted
    : `${formatted.formattedDate} · ${formatted.formattedTime}`;
};

export const EventDetailPage: React.FC<EventDetailPageProps> = ({ id }) => {
  const { event, loading, error } = useEvent(id);
  const checkoutHref = event ? `/events/${event.id}/checkout` : "/discover";
  const sidebarContent = event ? (
    <div className={styles.sidebarCard}>
      <p className={styles.sidebarLabel}>When</p>
      <p className={styles.sidebarValue}>{getDateText(event.date)}</p>
      <p className={styles.sidebarLabel}>Where</p>
      <p className={styles.sidebarValue}>{event.locationName ?? "TBA"}</p>
      <p className={styles.sidebarLabel}>Price</p>
      <p className={styles.sidebarValue}>
        {event.isFree ? "Free" : `KES ${event.price.toLocaleString()}`}
      </p>
      <a className={styles.sidebarButton} href={checkoutHref}>
        {event.isFree ? "RSVP" : "Get tickets"}
      </a>
    </div>
  ) : null;

  return (
    <PlansLayout activeItem="discover" variant="warm" sidebarContent={sidebarContent}>
      {loading && <p className={styles.stateText}>Loading event...</p>}
      {error && <p className={styles.stateText}>Failed to load this event.</p>}
      {!loading && !error && !event && (
        <p className={styles.stateText}>This event was not found.</p>
      )}
      {event && (
        <article className={styles.page}>
          <a className={styles.backLink} href="/discover">
            Back to Discover
          </a>
          <section className={styles.hero}>
            {event.image && (
              <img className={styles.heroImage} src={event.image} alt={event.name} />
            )}
            <div className={styles.heroOverlay}>
              <p className={styles.kicker}>{event.category?.[0]?.name ?? "Event"}</p>
              <h1 className={styles.title}>{event.name}</h1>
              <p className={styles.meta}>
                {getDateText(event.date)} · {event.locationName ?? "TBA"}
              </p>
            </div>
          </section>
          <div className={styles.bodyGrid}>
            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>About</h2>
              <p className={styles.bodyText}>
                {event.description ??
                  "A curated Pursuit event. Check details and confirm your spot before you go."}
              </p>
            </section>
            <aside className={styles.ticketPanel}>
              <p className={styles.panelLabel}>{event.ticketingEnabled ? "Tickets" : "Details"}</p>
              <p className={styles.panelPrice}>
                {event.isFree ? "Free" : `KES ${event.price.toLocaleString()}`}
              </p>
              {event.availableTickets !== null && event.availableTickets !== undefined && (
                <p className={styles.panelCopy}>{event.availableTickets} tickets available</p>
              )}
              <a className={styles.primaryButton} href={checkoutHref}>
                {event.isFree ? "RSVP now" : "Continue to checkout"}
              </a>
            </aside>
          </div>
          {(event.galleryDescription || event.curatorNote) && (
            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>Why it’s worth it</h2>
              <p className={styles.bodyText}>
                {event.curatorNote ?? event.galleryDescription}
              </p>
            </section>
          )}
        </article>
      )}
    </PlansLayout>
  );
};
