// The Hack The Box figures: what the site reads of
// client/public/assets/htb-stats.json, which scripts/fetch-htb-stats.mjs writes
// daily.

export interface ChallengeCategory {
  name: string;
  solved: number;
  total: number;
}

interface Figures {
  profile: {
    rank: string;
    ranking: number | null;
    user_owns: number;
    system_owns: number;
  };
  challenges?: { solved: number; total: number };
  challengeCategories?: ChallengeCategory[];
}

export interface HtbStats extends Figures {
  /** ISO 8601. */
  fetchedAt: string;
}

/** What the pages print, taken into the build by scripts/vite-site-data.ts. */
export interface HtbSnapshot extends Figures {
  /** "21 Dec 2026" */
  syncedOn: string;
}

/** Throws if the file is not a real snapshot. */
export function htbSnapshot(stats: HtbStats): HtbSnapshot {
  const syncedAt = new Date(stats?.fetchedAt);
  if (!stats?.profile?.rank || Number.isNaN(syncedAt.getTime()))
    throw new Error(
      "client/public/assets/htb-stats.json has no rank or no sync date. Restore the last good version of the file."
    );
  const { rank, ranking, user_owns, system_owns } = stats.profile;
  return {
    syncedOn: syncedAt.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    }),
    profile: { rank, ranking, user_owns, system_owns },
    challenges: stats.challenges,
    challengeCategories: stats.challengeCategories?.map(
      ({ name, solved, total }) => ({ name, solved, total })
    ),
  };
}
