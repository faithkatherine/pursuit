import React, { useState } from "react";
import type { EventInfoFragment } from "@shared/graphql/generated/graphql";
import { formatEventDate } from "@shared/utils/date";
import {
  getCategorySlug,
  getVariant,
} from "@shared/utils/categoryVariants";
import styles from "./RecommendationCardWeb.module.css";

interface RecommendationCardWebProps {
  event: EventInfoFragment;
  onPress: () => void;
  useVariant?: boolean;
  variant?: "default" | "frosted";
  onSaveToggle?: (event: EventInfoFragment, nextSaved: boolean) => void;
}

const variantClassBySlug: Record<string, string> = {
  "talks-and-ideas": styles.variantTalksAndIdeas,
  "workshops-and-classes": styles.variantWorkshopsAndClasses,
  "concerts-and-nightlife": styles.variantConcertsAndNightlife,
  "culture-and-arts": styles.variantCultureAndArts,
  "outdoors-and-active": styles.variantOutdoorsAndActive,
  "food-and-drink": styles.variantFoodAndDrink,
  "markets-and-popups": styles.variantMarketsAndPopups,
  travel: styles.variantTravel,
};

const getDateText = (date: string) => {
  const formattedDate = formatEventDate(date);
  return typeof formattedDate === "string"
    ? formattedDate
    : formattedDate.formattedDate;
};

export const RecommendationCardWeb: React.FC<RecommendationCardWebProps> = ({
  event,
  onPress,
  useVariant = true,
  variant = "default",
  onSaveToggle,
}) => {
  const [isSaved, setIsSaved] = useState(event.isSaved ?? false);
  const categoryVariant = useVariant ? getVariant(event) : null;
  const categorySlug = useVariant ? getCategorySlug(event) : null;
  const variantClass =
    categorySlug && categoryVariant
      ? variantClassBySlug[categorySlug] ?? styles.variantCultureAndArts
      : "";
  const cardClassName = [
    styles.card,
    categoryVariant ? styles.hasVariant : "",
    variantClass,
    variant === "frosted" ? styles.frosted : "",
  ]
    .filter(Boolean)
    .join(" ");

  const handleSaveClick = (eventClick: React.MouseEvent<HTMLButtonElement>) => {
    eventClick.stopPropagation();
    const nextSaved = !isSaved;
    setIsSaved(nextSaved);
    onSaveToggle?.(event, nextSaved);
  };

  const handleCardKeyDown = (keyEvent: React.KeyboardEvent<HTMLElement>) => {
    if (keyEvent.key === "Enter" || keyEvent.key === " ") {
      keyEvent.preventDefault();
      onPress();
    }
  };

  return (
    <article
      className={cardClassName}
      role="button"
      tabIndex={0}
      onClick={onPress}
      onKeyDown={handleCardKeyDown}
      aria-label={`Open ${event.name}`}
    >
        <button
          className={styles.saveButtonOuter}
          type="button"
          onClick={handleSaveClick}
          aria-label={isSaved ? `Unsave ${event.name}` : `Save ${event.name}`}
          aria-pressed={isSaved}
        >
          <span className={styles.heartIcon} aria-hidden="true">
            {isSaved ? "♥" : "♡"}
          </span>
        </button>

        <div className={styles.content}>
          <div className={styles.imageWrapper}>
            {event.image && (
              <img
                className={styles.image}
                src={event.image}
                alt={event.name}
              />
            )}
            <span className={styles.priceBadge}>
              <span className={styles.priceText}>
                {event.isFree ? "Free" : "Paid"}
              </span>
            </span>
            <span className={styles.dateBadge}>
              <span className={styles.dateBadgeLabel}>Date</span>
              <span className={styles.dateBadgeValue}>
                {getDateText(event.date)}
              </span>
            </span>
          </div>

          <div className={styles.textContent}>
            <h3 className={styles.eventName}>{event.name}</h3>
            <p className={styles.subtitle}>{event.locationName ?? "TBA"}</p>
          </div>
        </div>
    </article>
  );
};
