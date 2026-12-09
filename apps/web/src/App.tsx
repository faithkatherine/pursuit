import React from "react";
import { ApolloProvider } from "@apollo/client";
import { webApolloClient } from "@web/apollo/webApolloClient";
import { AuthPage } from "@web/pages/AuthPage";
import { CheckoutPage } from "@web/pages/CheckoutPage";
import { DiscoverPage } from "@web/pages/DiscoverPage";
import { EventDetailPage } from "@web/pages/EventDetailPage";
import { GroupPlanDetailPage } from "@web/pages/GroupPlanDetailPage";
import { GroupPlansPage } from "@web/pages/GroupPlansPage";
import { OnboardingPage } from "@web/pages/OnboardingPage";
import { PlansPage } from "@web/pages/PlansPage";
import { ProfilePage } from "@web/pages/ProfilePage";
import { VotePage } from "@web/pages/VotePage";
import "@web/styles/tokens.css";
import styles from "./App.module.css";

const getRoute = () => {
  const path =
    typeof window === "undefined" ? "/plans" : window.location.pathname;
  const voteMatch = path.match(/^\/vote\/([^/]+)$/);
  const publicVoteMatch = path.match(/^\/group-plans\/share\/([^/]+)$/);
  const groupDetailMatch = path.match(/^\/plans\/group\/([^/]+)$/);
  const eventCheckoutMatch = path.match(/^\/events\/([^/]+)\/checkout$/);
  const eventDetailMatch = path.match(/^\/events\/([^/]+)$/);

  if (voteMatch?.[1]) {
    return <VotePage shareToken={voteMatch[1]} />;
  }

  if (publicVoteMatch?.[1]) {
    return <VotePage shareToken={publicVoteMatch[1]} />;
  }

  if (groupDetailMatch?.[1]) {
    return <GroupPlanDetailPage id={groupDetailMatch[1]} />;
  }

  if (eventCheckoutMatch?.[1]) {
    return <CheckoutPage id={eventCheckoutMatch[1]} />;
  }

  if (eventDetailMatch?.[1]) {
    return <EventDetailPage id={eventDetailMatch[1]} />;
  }

  if (path === "/auth/signup") {
    return <AuthPage mode="signup" />;
  }

  if (path === "/auth/signin") {
    return <AuthPage mode="signin" />;
  }

  if (path === "/onboarding/preferences") {
    return <OnboardingPage step="preferences" />;
  }

  if (path === "/onboarding/confirmation" || path === "/onboarding/done") {
    return <OnboardingPage step="done" />;
  }

  if (path === "/onboarding/interests") {
    return <OnboardingPage step="interests" />;
  }

  if (path === "/discover" || path === "/explore") {
    return <DiscoverPage />;
  }

  if (path === "/plans/group") {
    return <GroupPlansPage />;
  }

  if (path === "/me" || path === "/profile") {
    return <ProfilePage />;
  }

  if (path === "/" || path === "/plans") {
    return <PlansPage />;
  }

  return (
    <div className={styles.fallback}>
      <div className={styles.fallbackInner}>
        <h1 className={styles.fallbackTitle}>Plans</h1>
        <p className={styles.fallbackText}>
          This web surface includes Discover, Plans, Profile, Event Detail,
          Checkout, Auth, Onboarding, and public voting pages.
        </p>
      </div>
    </div>
  );
};

export const App: React.FC = () => {
  return <ApolloProvider client={webApolloClient}>{getRoute()}</ApolloProvider>;
};
