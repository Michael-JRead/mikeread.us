// Summary band: six bare figures on one baseline, then one line saying how fresh
// they are. The snapshot is synced and deployed daily, so the build prints it into
// the page; only its age has to wait for the reader's clock.

import { useLayoutEffect, useState } from "react";
import type { ReactNode } from "react";
import { ExternalLink } from "lucide-react";
import { SNAPSHOT } from "virtual:htb-snapshot";
import { SITE_META } from "@/data/siteContent";
import HackTheBoxIcon from "@/components/HackTheBoxIcon";
import {
  FOCUS_RING,
  ICON,
  SECTION_SCROLL_MT,
  TOUCH_HIT,
  newTab,
} from "@/components/dossier/shared";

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

// The locale is fixed: the browser has to print what the build printed.
const numeral = (n: number | null | undefined) =>
  n == null ? (
    <Missing reason="not in this snapshot" />
  ) : (
    <span className={NUMBER}>{n.toLocaleString("en-US")}</span>
  );

const { profile, challenges, syncedAt, syncedOn } = SNAPSHOT;

function challengesValue(): ReactNode {
  if (challenges?.solved == null)
    return <Missing reason="not in this snapshot" />;
  const solved = challenges.solved.toLocaleString("en-US");
  if (!challenges.total) return <span className={NUMBER}>{solved}</span>;
  const total = challenges.total.toLocaleString("en-US");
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
  value: ReactNode;
}[] = [
  {
    label: "Rank",
    cell: "order-2 lg:min-w-[13.5rem]",
    box: VALUE_BOX,
    value: (
      <span className="whitespace-nowrap text-xl font-bold leading-none text-white sm:text-3xl md:text-4xl">
        {profile.rank}
      </span>
    ),
  },
  {
    label: "Global rank",
    cell: "order-3 lg:min-w-[7.5rem]",
    box: LOWER_BOX,
    value:
      profile.ranking == null ? (
        <Missing reason="not ranked" />
      ) : (
        <span
          className={NUMBER}
        >{`#${profile.ranking.toLocaleString("en-US")}`}</span>
      ),
  },
  {
    label: "User owns",
    cell: "order-5",
    box: LOWER_BOX,
    value: numeral(profile.user_owns),
  },
  {
    label: "Root owns",
    cell: "order-6",
    box: LOWER_BOX,
    value: numeral(profile.system_owns),
  },
  {
    label: "Challenges solved",
    cell: "order-4",
    box: LOWER_BOX,
    value: challengesValue(),
  },
];

/** How old the snapshot is in words, for as long as that still counts as fresh. */
function freshness(now: number): string | null {
  const hours = (now - Date.parse(syncedAt)) / 3_600_000;
  if (hours >= 48) return null;
  return hours < 1
    ? "Synced under an hour ago"
    : `Synced ${Math.floor(hours)}h ago`;
}

function VerifyLink() {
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
        {profile.avatar && !broken ? (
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
      <span title={profile.name} className="mr-1.5 max-w-[12rem] truncate">
        {profile.name}
      </span>{" "}
      Verify on HTB
      <ExternalLink size={ICON.md} aria-hidden="true" />
    </a>
  );
}

function SyncLine() {
  // Null in the prerendered page and in the render that takes it over.
  const [now, setNow] = useState<number | null>(null);
  useLayoutEffect(() => setNow(Date.now()), []);
  const age = now === null ? null : freshness(now);
  return (
    // A fixed height: two 24px lines below sm, one from sm up, where the status
    // goes last because its length changes and nothing follows it.
    <p className="mt-5 flex h-12 flex-wrap content-center items-center gap-x-3 font-mono text-[11px] text-slate-400 sm:h-6">
      <span className="flex h-6 w-full items-center gap-2 sm:order-2 sm:w-auto">
        <span
          aria-hidden="true"
          className={`h-1.5 w-1.5 shrink-0 rounded-full ${now === null ? "bg-slate-500" : age ? "bg-emerald-400" : "bg-amber-400"}`}
        />
        <time dateTime={syncedAt}>{age ?? `Snapshot from ${syncedOn}`}</time>
      </span>
      <VerifyLink />
    </p>
  );
}

export function ProfileBand({
  count,
  onJump,
}: {
  count: number;
  onJump: () => void;
}) {
  return (
    <div className="mt-6">
      <h2 className="sr-only">Profile summary</h2>
      <dl className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3 lg:flex lg:items-start lg:gap-x-10">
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
            <dd className={box}>{value}</dd>
          </div>
        ))}
      </dl>
      <SyncLine />
    </div>
  );
}
