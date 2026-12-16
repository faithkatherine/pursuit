import React, { useMemo, useState } from "react";
import { useMyGroupPlans } from "@shared/hooks";
import { GroupPlansGroupPlanStatusChoices } from "@shared/graphql/generated/graphql";
import type { GetMyGroupPlansQuery } from "@shared/graphql/generated/graphql";
import { GroupPlanCardWeb } from "@web/components/GroupPlanCardWeb";
import { PlansLayout } from "@web/layouts/PlansLayout";
import styles from "./GroupPlansPage.module.css";

type GroupTab = "active" | "draft" | "past";
type GroupPlanSummary = NonNullable<GetMyGroupPlansQuery["myGroupPlans"]>[number];

interface GroupPlansPageProps {
  embedded?: boolean;
}

const statusByTab: Record<GroupTab, GroupPlansGroupPlanStatusChoices> = {
  active: GroupPlansGroupPlanStatusChoices.Open,
  draft: GroupPlansGroupPlanStatusChoices.Draft,
  past: GroupPlansGroupPlanStatusChoices.Closed,
};

const Content: React.FC = () => {
  const [tab, setTab] = useState<GroupTab>("active");
  const { groupPlans, loading, error } = useMyGroupPlans();
  const filteredPlans = useMemo(
    () => groupPlans.filter((plan) => plan.status === statusByTab[tab]),
    [groupPlans, tab],
  );

  const openPlan = (plan: GroupPlanSummary) => {
    window.location.href = `/plans/group/${plan.id}`;
  };

  return (
    <>
      <div className={styles.tabs} role="tablist" aria-label="Group plans tabs">
        {(["active", "draft", "past"] as const).map((nextTab) => (
          <button
            key={nextTab}
            className={`${styles.tabButton} ${tab === nextTab ? styles.tabButtonActive : ""}`}
            type="button"
            onClick={() => setTab(nextTab)}
            aria-selected={tab === nextTab}
          >
            {nextTab}
          </button>
        ))}
      </div>
      {loading && <p className={styles.stateText}>Loading group plans...</p>}
      {error && <p className={styles.stateText}>Failed to load group plans.</p>}
      {!loading && !error && filteredPlans.length === 0 && (
        <p className={styles.stateText}>No {tab} group plans yet.</p>
      )}
      {!loading && !error && filteredPlans.length > 0 && (
        <div className={styles.list}>
          {filteredPlans.map((plan) => (
            <GroupPlanCardWeb key={plan.id} plan={plan} onOpen={openPlan} />
          ))}
        </div>
      )}
    </>
  );
};

export const GroupPlansPage: React.FC<GroupPlansPageProps> = ({ embedded }) => {
  if (embedded) {
    return <Content />;
  }

  return (
    <PlansLayout>
      <Content />
    </PlansLayout>
  );
};
