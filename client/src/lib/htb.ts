// The shape of client/public/assets/htb-stats.json, written daily by
// scripts/fetch-htb-stats.mjs.

export interface ChallengeCategory {
  name: string;
  solved: number;
  total: number;
  percentage: number;
}

export interface HtbActivityItem {
  name: string;
  object_type: string;
  type: string;
  date: string;
  date_diff: string;
  points: number;
  first_blood: boolean;
}

export interface HtbStats {
  fetchedAt: string;
  generatedAt?: string;
  commit?: string;
  runUrl?: string;
  userId: number;
  profile: {
    name: string;
    avatar?: string | null;
    rank: string;
    ranking: number | null;
    points: number;
    user_owns: number;
    system_owns: number;
    user_bloods: number;
    system_bloods: number;
    respects: number;
    team: string | null;
    current_rank_progress: number | null;
    next_rank: string | null;
    next_rank_points?: number | null;
    rank_ownership?: number | null;
  };
  activity: HtbActivityItem[];
  challenges?: { solved: number; total: number };
  challengeCategories?: ChallengeCategory[];
}

/** What the pages print from that file, taken into the build by scripts/vite-site-data.ts. */
export interface HtbSnapshot {
  /** When the figures were synced, ISO 8601. */
  syncedAt: string;
  /** The same as a date, "21 Dec 2026". */
  syncedOn: string;
  profile: Pick<
    HtbStats["profile"],
    "name" | "avatar" | "rank" | "ranking" | "user_owns" | "system_owns"
  >;
  challenges?: HtbStats["challenges"];
  challengeCategories?: ChallengeCategory[];
}

/** Keeps the part above, and throws if the file is not a real snapshot. */
export function htbSnapshot(stats: HtbStats): HtbSnapshot {
  const profile = stats?.profile;
  const syncedAt = stats?.generatedAt ?? stats?.fetchedAt;
  if (!profile?.rank || Number.isNaN(Date.parse(syncedAt)))
    throw new Error(
      "client/public/assets/htb-stats.json has no rank or no sync date. Restore the last good version of the file."
    );
  const { name, avatar, rank, ranking, user_owns, system_owns } = profile;
  return {
    syncedAt,
    syncedOn: new Date(syncedAt).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    }),
    profile: {
      name,
      // The sync script normally saves a copy on this site. If it could not, the
      // pages show an icon: they load nothing from other sites.
      avatar: avatar?.startsWith("/") ? avatar : null,
      rank,
      ranking,
      user_owns,
      system_owns,
    },
    challenges: stats.challenges,
    challengeCategories: stats.challengeCategories,
  };
}
