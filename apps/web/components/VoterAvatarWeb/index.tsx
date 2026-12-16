import React from "react";
import type { VoterInfoType } from "@shared/graphql/generated/graphql";
import styles from "./VoterAvatarWeb.module.css";

interface VoterAvatarWebProps {
  voter: Pick<VoterInfoType, "displayInitial" | "displayColor" | "profilePicture" | "voterName">;
}

interface VoterAvatarRowWebProps {
  voters: VoterAvatarWebProps["voter"][];
  interestedCount: number;
  maxVisible?: number;
}

const colorClassNames: Record<string, string> = {
  purple: styles.purple,
  pink: styles.pink,
  teal: styles.teal,
  amber: styles.amber,
  coral: styles.coral,
};

export const VoterAvatarWeb: React.FC<VoterAvatarWebProps> = ({ voter }) => {
  const colorClass = colorClassNames[voter.displayColor] ?? styles.fallback;
  const label = voter.voterName
    ? `${voter.voterName} voted interested`
    : "Anonymous voter";

  return (
    <span className={`${styles.avatar} ${colorClass}`} aria-label={label}>
      {voter.profilePicture ? (
        <img src={voter.profilePicture} alt="" />
      ) : (
        voter.displayInitial.slice(0, 1)
      )}
    </span>
  );
};

export const VoterAvatarRowWeb: React.FC<VoterAvatarRowWebProps> = ({
  voters,
  interestedCount,
  maxVisible = 5,
}) => {
  if (interestedCount === 0) {
    return <p className={styles.empty}>No votes yet</p>;
  }

  const visibleVoters = voters.slice(0, maxVisible);
  const hiddenCount = Math.max(0, interestedCount - visibleVoters.length);

  return (
    <div className={styles.row}>
      <div className={styles.stack} aria-label={`${interestedCount} interested`}>
        {visibleVoters.map((voter, index) => (
          <VoterAvatarWeb
            key={`${voter.displayInitial}-${voter.displayColor}-${index}`}
            voter={voter}
          />
        ))}
        {hiddenCount > 0 && (
          <span className={styles.overflow}>+{hiddenCount}</span>
        )}
      </div>
      <p className={styles.count}>{interestedCount} interested</p>
    </div>
  );
};
