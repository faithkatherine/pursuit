import React from "react";
import { Navigate, Outlet, Route, Routes, useParams } from "react-router-dom";
import { useAuth } from "@web/providers/AuthProvider";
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

const AuthLoading = () => (
  <div role="status" aria-live="polite">
    Checking your session…
  </div>
);

const EntryRoute = () => {
  const { isLoading, isAuthenticated, needsOnboarding } = useAuth();
  if (isLoading) return <AuthLoading />;
  if (!isAuthenticated) return <Navigate to="/auth/signin" replace />;
  return (
    <Navigate
      to={needsOnboarding ? "/onboarding/preferences" : "/plans"}
      replace
    />
  );
};

const ProtectedRoutes = () => {
  const { isLoading, isAuthenticated, needsOnboarding } = useAuth();
  if (isLoading) return <AuthLoading />;
  if (!isAuthenticated) return <Navigate to="/auth/signin" replace />;
  return needsOnboarding ? (
    <Navigate to="/onboarding/preferences" replace />
  ) : (
    <Outlet />
  );
};

const OnboardingRoute = () => {
  const { isLoading, isAuthenticated, needsOnboarding } = useAuth();
  if (isLoading) return <AuthLoading />;
  if (!isAuthenticated) return <Navigate to="/auth/signin" replace />;
  if (!needsOnboarding) return <Navigate to="/plans" replace />;
  return <Outlet />;
};

const GuestRoute = () => {
  const { isLoading, isAuthenticated, needsOnboarding } = useAuth();
  if (isLoading) return <AuthLoading />;
  if (!isAuthenticated) return <Outlet />;
  return (
    <Navigate
      to={needsOnboarding ? "/onboarding/preferences" : "/plans"}
      replace
    />
  );
};

const VotePageRoute = () => {
  const { shareToken = "" } = useParams();
  return <VotePage shareToken={shareToken} />;
};

const GroupPlanDetailRoute = () => {
  const { id = "" } = useParams();
  return <GroupPlanDetailPage id={id} />;
};

const EventDetailRoute = () => {
  const { id = "" } = useParams();
  return <EventDetailPage id={id} />;
};

const CheckoutRoute = () => {
  const { id = "" } = useParams();
  return <CheckoutPage id={id} />;
};

export const AppRouter: React.FC = () => (
  <Routes>
    <Route path="/" element={<EntryRoute />} />

    <Route element={<GuestRoute />}>
      <Route path="/auth/signup" element={<AuthPage mode="signup" />} />
      <Route path="/auth/signin" element={<AuthPage mode="signin" />} />
    </Route>

    <Route path="/vote/:shareToken" element={<VotePageRoute />} />
    <Route path="/group-plans/share/:shareToken" element={<VotePageRoute />} />

    <Route element={<ProtectedRoutes />}>
      <Route path="/plans" element={<PlansPage />} />
      <Route path="/plans/group" element={<GroupPlansPage />} />
      <Route path="/plans/group/:id" element={<GroupPlanDetailRoute />} />
      <Route path="/discover" element={<DiscoverPage />} />
      <Route path="/explore" element={<Navigate to="/discover" replace />} />
      <Route path="/me" element={<ProfilePage />} />
      <Route path="/profile" element={<Navigate to="/me" replace />} />
      <Route path="/events/:id" element={<EventDetailRoute />} />
      <Route path="/events/:id/checkout" element={<CheckoutRoute />} />
    </Route>

    <Route element={<OnboardingRoute />}>
      <Route
        path="/onboarding/preferences"
        element={<OnboardingPage step="preferences" />}
      />
      <Route
        path="/onboarding/interests"
        element={<OnboardingPage step="interests" />}
      />
      <Route
        path="/onboarding/confirmation"
        element={<OnboardingPage step="done" />}
      />
      <Route
        path="/onboarding/done"
        element={<Navigate to="/onboarding/confirmation" replace />}
      />
    </Route>

    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);
