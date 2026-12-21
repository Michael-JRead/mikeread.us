// Summary band: six bare figures on one baseline, then one line saying how fresh
// they are. The write-up count is static; the other five come from the snapshot
// and keep the same boxes while loading, ready and failed, so nothing moves.

import { useState } from "react";
import type { ReactNode } from "react";
import { ExternalLink } from "lucide-react";
import { SITE_META } from "@/data/siteContent";
import HackTheBoxIcon from "@/components/HackTheBoxIcon";
import {
  FOCUS_RING,
  ICON,
  SECTION_SCROLL_MT,
  TOUCH_HIT,
  newTab,
} from "@/components/dossier/shared";
import type { HtbStats } from "@/lib/htb";
import type { HtbSnapshot, SnapshotStatus } from "./useHtbSnapshot";

const VALUE_BOX = "flex h-12 items-end md:h-15";
// Below sm these figures share no row with the 48px hero, so their box is lower.
const LOWER_BOX = "flex h-8 items-end sm:h-12 md:h-15";
const LABEL =
  "mt-2 block font-mono text-[11px] uppercase tracking-[0.16em] text-slate-400";
const NUMBER =
  "text-2xl font-bold leading-none tabular-nums text-white sm:text-3xl md:text-4xl";

/** An em dash where a figure would be, with the reason for screen readers. */
function Missing({ reason }: { reason: string }) {
  return (
    <span className={NUMBER}>
      <span aria-hidden="true" className="text-2xl font-medium text-slate-400">
        —
      </span>
      <span className="sr-only">{reason}</span>
    </span>
  );
}

const numeral = (n: number | null | undefined) =>
  n == null ? (
    <Missing reason="not in this snapshot" />
  ) : (
    <span className={NUMBER}>{n.toLocaleString()}</span>
  );

function challengesValue(challenges: HtbStats["challenges"]): ReactNode {
  if (challenges?.solved == null)
    return <Missing reason="not in this snapshot" />;
  const solved = challenges.solved.toLocaleString();
  if (!challenges.total) return <span className={NUMBER}>{solved}</span>;
  const total = challenges.total.toLocaleString();
  return (
    <span className={NUMBER}>
      <span aria-hidden="true">
        {solved}
        <span className="text-slate-200">/{total}</span>
      </span>
      <span className="sr-only">{`${solved} of ${total}`}</span>
    </span>
  );
}

// Below sm the grid pairs Global rank with Challenges solved and the two owns
// figures with each other; from sm up the cells follow source order. At lg the
// cells size to their content, so the two whose value can outgrow its label
// reserve room for it ("Elite Hacker", "#1,945") and the rest never move.
const FIGURES: {
  label: string;
  cell: string;
  box: string;
  value: (data: HtbStats) => ReactNode;
}[] = [
  {
    label: "Rank",
    cell: "order-2 lg:min-w-[13.5rem]",
    box: VALUE_BOX,
    value: ({ profile }) => (
      <span className="whitespace-nowrap text-xl font-bold leading-none text-white sm:text-3xl md:text-4xl">
        {profile.rank}
      </span>
    ),
  },
  {
    label: "Global rank",
    cell: "order-3 lg:min-w-[7.5rem]",
    box: LOWER_BOX,
    value: ({ profile }) =>
      profile.ranking == null ? (
        <Missing reason="not ranked" />
      ) : (
        <span className={NUMBER}>{`#${profile.ranking.toLocaleString()}`}</span>
      ),
  },
  {
    label: "User owns",
    cell: "order-5",
    box: LOWER_BOX,
    value: ({ profile }) => numeral(profile.user_owns),
  },
  {
    label: "Root owns",
    cell: "order-6",
    box: LOWER_BOX,
    value: ({ profile }) => numeral(profile.system_owns),
  },
  {
    label: "Challenges solved",
    cell: "order-4",
    box: LOWER_BOX,
    value: ({ challenges }) => challengesValue(challenges),
  },
];

/** How old the snapshot is, in words, and whether that still counts as fresh (under 48h). */
function snapshotAge(iso: string | undefined): {
  text: string;
  fresh: boolean;
} {
  const synced = new Date(iso ?? "");
  const hours = (Date.now() - synced.getTime()) / 3_600_000;
  if (Number.isNaN(hours)) return { text: "Sync time unknown", fresh: false };
  if (hours < 1) return { text: "Synced under an hour ago", fresh: true };
  if (hours < 48)
    return { text: `Synced ${Math.floor(hours)}h ago`, fresh: true };
  const date = synced.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  return { text: `Snapshot from ${date}`, fresh: false };
}

function VerifyLink({
  profile,
  loading,
}: {
  profile?: HtbStats["profile"];
  loading: boolean;
}) {
  const [broken, setBroken] = useState(false);
  return (
    <a
      href={SITE_META.social.hackthebox}
      {...newTab}
      className={`inline-flex min-h-6 items-center gap-1.5 rounded-sm text-rose-300 hover:text-rose-200 sm:order-1 ${TOUCH_HIT} ${SECTION_SCROLL_MT} ${FOCUS_RING}`}
    >
      <span
        aria-hidden="true"
        className="inline-flex h-5 w-5 shrink-0 items-center justify-center"
      >
        {profile?.avatar && !broken ? (
          <img
            src={profile.avatar}
            alt=""
            width={20}
            height={20}
            onError={() => setBroken(true)}
            className="h-5 w-5 rounded-full object-cover"
          />
        ) : (
          <HackTheBoxIcon size={ICON.xl} />
        )}
      </span>
      {/* As wide as the 12-character handle that replaces it. */}
      {loading && (
        <span
          aria-hidden="true"
          className="mr-1.5 h-3 w-[12ch] animate-pulse rounded bg-slate-800 motion-reduce:animate-none"
        />
      )}
      {profile && (
        <span title={profile.name} className="mr-1.5 max-w-[12rem] truncate">
          {profile.name}
        </span>
      )}{" "}
      Verify on HTB
      <ExternalLink size={ICON.md} aria-hidden="true" />
    </a>
  );
}

function SyncLine({ status, data }: HtbSnapshot) {
  const iso = data?.generatedAt ?? data?.fetchedAt;
  const age = snapshotAge(iso);
  return (
    // A fixed height: two 24px lines below sm, one from sm up, where the status
    // goes last because its length changes and nothing follows it.
    <p className="mt-5 flex h-12 flex-wrap content-center items-center gap-x-3 font-mono text-[11px] text-slate-400 sm:h-6">
      <span className="flex h-6 w-full items-center gap-2 sm:order-2 sm:w-auto">
        {status !== "loading" && (
          <span
            aria-hidden="true"
            className={`h-1.5 w-1.5 shrink-0 rounded-full ${status === "ready" && age.fresh ? "bg-emerald-400" : "bg-amber-400"}`}
          />
        )}
        {status === "loading" && "Loading today's snapshot"}
        {status === "error" && "Stats did not load."}
        {status === "ready" && <time dateTime={iso}>{age.text}</time>}
      </span>
      <VerifyLink profile={data?.profile} loading={status === "loading"} />
    </p>
  );
}

function figureFor(
  status: SnapshotStatus,
  data: HtbStats | null,
  value: (data: HtbStats) => ReactNode
): ReactNode {
  if (status === "loading")
    return (
      // Keyed, so the value replaces it rather than moving into place.
      <span
        key="placeholder"
        aria-hidden="true"
        className="h-7 w-16 animate-pulse rounded bg-slate-800 motion-reduce:animate-none"
      />
    );
  return data ? value(data) : <Missing reason="not available" />;
}

export function ProfileBand({
  status,
  data,
  count,
  onJump,
}: HtbSnapshot & { count: number; onJump: () => void }) {
  return (
    <div className="mt-6">
      <h2 className="sr-only">Profile summary</h2>
      <dl
        aria-busy={status === "loading"}
        className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3 lg:flex lg:items-start lg:gap-x-10"
      >
        {count > 0 && (
          <div className="order-1 sm:order-none">
            {/* The visible label sits inside the link, so the term is repeated
                for the description list only. */}
            <dt className="sr-only">Write-ups</dt>
            <dd>
              <a
                href="#walkthroughs"
                onClick={e => {
                  e.preventDefault();
                  onJump();
                }}
                className={`group block w-fit rounded-sm ${SECTION_SCROLL_MT} ${FOCUS_RING}`}
              >
                <span className={VALUE_BOX}>
                  <span className="text-5xl font-bold leading-none tracking-tight tabular-nums text-rose-300 md:text-6xl">
                    {count}
                  </span>
                </span>{" "}
                <span
                  className={`${LABEL} underline-offset-2 group-hover:underline group-focus-visible:underline`}
                >
                  Write-ups
                </span>
              </a>
            </dd>
          </div>
        )}
        {FIGURES.map(({ label, cell, box, value }) => (
          // The value shows first but the term comes first in the DOM;
          // justify-end keeps values on one line when a label wraps.
          <div
            key={label}
            className={`flex flex-col-reverse justify-end ${cell} sm:order-none`}
          >
            <dt className={LABEL}>{label}</dt>
            <dd className={box}>{figureFor(status, data, value)}</dd>
          </div>
        ))}
      </dl>
      <SyncLine status={status} data={data} />
    </div>
  );
}
