import React, { useMemo, useState } from "react";
import type { EventInfoFragment } from "@shared/graphql/generated/graphql";
import { useHomeData } from "@shared/hooks";
import { formatEventDate } from "@shared/utils/date";
import { filterByCategory, filterByDate, filterByLocation } from "@shared/utils/eventFilters";
import { RecommendationCardWeb } from "@web/components/RecommendationCardWeb";
import { PlansLayout } from "@web/layouts/PlansLayout";
import styles from "./DiscoverPage.module.css";

type PriceFilter = "all" | "free" | "paid";
type DateFilter = "Today" | "This weekend" | "Next week";

const DATE_FILTERS: DateFilter[] = ["Today", "This weekend", "Next week"];
const CATEGORY_FILTERS = [
  "All",
  "Concerts & Nightlife",
  "Outdoors & Active",
  "Arts & Culture",
  "Food & Drink",
  "Markets",
  "Wellness",
  "Talks & Workshops",
] as const;
const LOCATION_FILTERS = [
  "All areas",
  "Westlands",
  "Kilimani",
  "Karen",
  "CBD",
  "Gigiri",
] as const;

const cleanEvents = (
  events?: Array<EventInfoFragment | null> | null,
): EventInfoFragment[] => events?.filter(Boolean) as EventInfoFragment[] ?? [];

const openEvent = (event: EventInfoFragment) => {
  window.location.href = `/events/${event.id}`;
};

const getPriceFilteredEvents = (
  events: EventInfoFragment[],
  priceFilter: PriceFilter,
) => {
  if (priceFilter === "free") {
    return events.filter((event) => event.isFree);
  }

  if (priceFilter === "paid") {
    return events.filter((event) => !event.isFree);
  }

  return events;
};

const getFormattedDateText = (date: string) => {
  const formatted = formatEventDate(date);
  return typeof formatted === "string" ? formatted : formatted.formattedDate;
};

export const DiscoverPage: React.FC = () => {
  const [search, setSearch] = useState("");
  const [priceFilter, setPriceFilter] = useState<PriceFilter>("all");
  const [dateFilter, setDateFilter] = useState<DateFilter | null>(null);
  const [categoryFilters, setCategoryFilters] = useState<string[]>([]);
  const [locationFilters, setLocationFilters] = useState<string[]>([]);
  const { data, loading, error } = useHomeData(
    dateFilter === "This weekend"
      ? "weekend"
      : dateFilter === "Next week"
        ? "next_week"
        : dateFilter === "Today"
          ? "tonight"
          : null,
  );
  const home = data?.getHome;
  const recommendations = cleanEvents(home?.recommendations);
  const trending = cleanEvents(home?.trending);
  const upcoming = cleanEvents(home?.upcomingEvents);
  const allEvents = useMemo(() => {
    const byId = new Map<string, EventInfoFragment>();
    [...recommendations, ...trending, ...upcoming].forEach((event) => {
      byId.set(event.id, event);
    });
    return Array.from(byId.values());
  }, [recommendations, trending, upcoming]);
  const visibleEvents = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    const searched = normalizedSearch
      ? allEvents.filter((event) =>
          `${event.name} ${event.locationName ?? ""} ${event.category?.[0]?.name ?? ""}`
            .toLowerCase()
            .includes(normalizedSearch),
        )
      : allEvents;
    const byDate = dateFilter ? filterByDate(searched, dateFilter) : searched;
    const byCategory = categoryFilters.reduce(
      (events, category) => filterByCategory(events, category),
      byDate,
    );
    const byLocation = locationFilters.reduce(
      (events, location) => filterByLocation(events, location),
      byCategory,
    );
    return getPriceFilteredEvents(byLocation, priceFilter);
  }, [allEvents, categoryFilters, dateFilter, locationFilters, priceFilter, search]);
  const editorsPick = home?.editorsPick ?? visibleEvents[0];
  const groupedEvents = useMemo(() => {
    return visibleEvents.reduce<Record<string, EventInfoFragment[]>>((groups, event) => {
      const key = event.category?.[0]?.name ?? "Events";
      groups[key] = [...(groups[key] ?? []), event];
      return groups;
    }, {});
  }, [visibleEvents]);

  const sidebarContent = (
    <div className={styles.sidebarFilters}>
      <label className={styles.searchLabel}>
        <span>Search</span>
        <input
          className={styles.searchInput}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Artists, venues, moods"
        />
      </label>
      <div className={styles.filterGroup}>
        <p className={styles.filterTitle}>When</p>
        {DATE_FILTERS.map((filter) => (
          <button
            key={filter}
            className={`${styles.filterButton} ${dateFilter === filter ? styles.filterButtonActive : ""}`}
            type="button"
            onClick={() => setDateFilter((current) => (current === filter ? null : filter))}
          >
            {filter}
          </button>
        ))}
      </div>
      <div className={styles.filterGroup}>
        <p className={styles.filterTitle}>Category</p>
        {CATEGORY_FILTERS.map((category) => (
          <button
            key={category}
            className={`${styles.filterButton} ${
              category === "All"
                ? categoryFilters.length === 0
                  ? styles.filterButtonActive
                  : ""
                : categoryFilters.includes(category)
                  ? styles.filterButtonActive
                  : ""
            }`}
            type="button"
            onClick={() => {
              if (category === "All") {
                setCategoryFilters([]);
                return;
              }
              setCategoryFilters((current) =>
                current.includes(category)
                  ? current.filter((value) => value !== category)
                  : [...current, category],
              );
            }}
          >
            {category}
          </button>
        ))}
      </div>
      <div className={styles.filterGroup}>
        <p className={styles.filterTitle}>Area</p>
        {LOCATION_FILTERS.map((location) => (
          <button
            key={location}
            className={`${styles.filterButton} ${
              location === "All areas"
                ? locationFilters.length === 0
                  ? styles.filterButtonActive
                  : ""
                : locationFilters.includes(location)
                  ? styles.filterButtonActive
                  : ""
            }`}
            type="button"
            onClick={() => {
              if (location === "All areas") {
                setLocationFilters([]);
                return;
              }
              setLocationFilters((current) =>
                current.includes(location)
                  ? current.filter((value) => value !== location)
                  : [...current, location],
              );
            }}
          >
            {location}
          </button>
        ))}
      </div>
      <div className={styles.filterGroup}>
        <p className={styles.filterTitle}>Price</p>
        {(["all", "free", "paid"] as const).map((price) => (
          <button
            key={price}
            className={`${styles.filterButton} ${priceFilter === price ? styles.filterButtonActive : ""}`}
            type="button"
            onClick={() => setPriceFilter(price)}
          >
            {price}
          </button>
        ))}
      </div>
      <button
        className={styles.clearButton}
        type="button"
        onClick={() => {
          setDateFilter(null);
          setCategoryFilters([]);
          setLocationFilters([]);
          setPriceFilter("all");
          setSearch("");
        }}
      >
        Clear filters
      </button>
    </div>
  );

  return (
    <PlansLayout activeItem="discover" variant="warm" sidebarContent={sidebarContent}>
      <section className={styles.header}>
        <p className={styles.kicker}>{home?.cityName ?? "Nairobi"}</p>
        <h1 className={styles.title}>{home?.greeting ?? "Discover what’s worth leaving for."}</h1>
        <p className={styles.copy}>
          Browse a curated feed of events, openings, pop-ups, workshops, and nights out.
        </p>
      </section>

      {loading && <p className={styles.stateText}>Loading Discover...</p>}
      {error && <p className={styles.stateText}>Failed to load Discover.</p>}

      {!loading && !error && editorsPick && (
        <section className={styles.hero} aria-labelledby="editors-pick-title">
          {editorsPick.image && (
            <img className={styles.heroImage} src={editorsPick.image} alt={editorsPick.name} />
          )}
          <div className={styles.heroOverlay}>
            <p className={styles.kicker}>Editor’s Pick</p>
            <h2 className={styles.heroTitle} id="editors-pick-title">
              {editorsPick.name}
            </h2>
            <p className={styles.heroMeta}>
              {getFormattedDateText(editorsPick.date)} ·{" "}
              {editorsPick.locationName ?? "TBA"}
            </p>
            <button className={styles.heroButton} type="button" onClick={() => openEvent(editorsPick)}>
              View event
            </button>
          </div>
        </section>
      )}

      {!loading && !error && visibleEvents.length === 0 && (
        <p className={styles.stateText}>No events match those filters yet.</p>
      )}

      {!loading && !error && visibleEvents.length > 0 && (
        <div className={styles.sections}>
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Made for your week</h2>
            <div className={styles.cardGrid}>
              {visibleEvents.slice(0, 6).map((event) => (
                <RecommendationCardWeb
                  key={event.id}
                  event={event}
                  onPress={() => openEvent(event)}
                />
              ))}
            </div>
          </section>
          {Object.entries(groupedEvents).map(([category, events]) => (
            <section className={styles.section} key={category}>
              <h2 className={styles.sectionTitle}>{category}</h2>
              <div className={styles.cardRow}>
                {events.slice(0, 4).map((event) => (
                  <RecommendationCardWeb
                    key={event.id}
                    event={event}
                    onPress={() => openEvent(event)}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </PlansLayout>
  );
};
