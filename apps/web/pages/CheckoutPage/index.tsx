import React, { useMemo, useState } from "react";
import { useEvent } from "@shared/hooks";
import { formatEventDate } from "@shared/utils/date";
import { PlansLayout } from "@web/layouts/PlansLayout";
import styles from "./CheckoutPage.module.css";

interface CheckoutPageProps {
  id: string;
}

const getDateText = (date: string) => {
  const formatted = formatEventDate(date);
  return typeof formatted === "string"
    ? formatted
    : `${formatted.formattedDate} · ${formatted.formattedTime}`;
};

export const CheckoutPage: React.FC<CheckoutPageProps> = ({ id }) => {
  const [quantity, setQuantity] = useState(1);
  const { event, loading, error } = useEvent(id);
  const unitPrice = event?.isFree ? 0 : event?.price ?? 0;
  const serviceFee = unitPrice > 0 ? 180 : 0;
  const total = useMemo(
    () => quantity * unitPrice + (unitPrice > 0 ? serviceFee : 0),
    [quantity, serviceFee, unitPrice],
  );

  return (
    <PlansLayout activeItem="discover" variant="warm">
      <main className={styles.page}>
        <a className={styles.backLink} href={event ? `/events/${event.id}` : "/discover"}>
          Back to event
        </a>
        {loading && <p className={styles.stateText}>Loading checkout...</p>}
        {error && <p className={styles.stateText}>Failed to load checkout.</p>}
        {!loading && !error && !event && (
          <p className={styles.stateText}>This event was not found.</p>
        )}
        {event && (
          <>
            <section className={styles.header}>
              <p className={styles.kicker}>Checkout</p>
              <h1 className={styles.title}>{event.name}</h1>
              <p className={styles.meta}>
                {getDateText(event.date)} · {event.locationName ?? "TBA"}
              </p>
            </section>
            <div className={styles.grid}>
              <section className={styles.card}>
                <h2 className={styles.sectionTitle}>Tickets</h2>
                <div className={styles.ticketRow}>
                  <div>
                    <p className={styles.ticketName}>
                      {event.isFree ? "RSVP" : "General admission"}
                    </p>
                    <p className={styles.ticketMeta}>
                      {event.isFree ? "No charge" : `KES ${unitPrice.toLocaleString()} each`}
                    </p>
                  </div>
                  <div className={styles.stepper} aria-label="Ticket quantity">
                    <button
                      className={styles.stepperButton}
                      type="button"
                      onClick={() => setQuantity((current) => Math.max(1, current - 1))}
                    >
                      −
                    </button>
                    <span className={styles.quantity}>{quantity}</span>
                    <button
                      className={styles.stepperButton}
                      type="button"
                      onClick={() => setQuantity((current) => Math.min(6, current + 1))}
                    >
                      +
                    </button>
                  </div>
                </div>
                <h2 className={styles.sectionTitle}>Pay with M-Pesa</h2>
                <label className={styles.field}>
                  <span className={styles.label}>Phone number</span>
                  <input
                    className={styles.input}
                    type="tel"
                    inputMode="tel"
                    placeholder="07XX XXX XXX"
                  />
                </label>
                <p className={styles.helperText}>
                  We’ll send an STK push to confirm your ticket.
                </p>
              </section>
              <aside className={styles.summary}>
                <h2 className={styles.sectionTitle}>Order summary</h2>
                <div className={styles.summaryRow}>
                  <span>{quantity} × ticket</span>
                  <span>KES {(quantity * unitPrice).toLocaleString()}</span>
                </div>
                <div className={styles.summaryRow}>
                  <span>Service fee</span>
                  <span>KES {serviceFee.toLocaleString()}</span>
                </div>
                <div className={styles.totalRow}>
                  <span>Total</span>
                  <span>KES {total.toLocaleString()}</span>
                </div>
                <button className={styles.primaryButton} type="button">
                  {event.isFree ? "Confirm RSVP" : "Pay with M-Pesa"}
                </button>
              </aside>
            </div>
          </>
        )}
      </main>
    </PlansLayout>
  );
};
