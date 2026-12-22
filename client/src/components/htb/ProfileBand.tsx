import type { ReactNode } from "react";
import { SNAPSHOT } from "virtual:htb-snapshot";
import TextLink from "@/components/TextLink";
import { SITE_META } from "@/data/siteContent";

/** A dash in place of a figure, and the reason for screen readers. */
function Missing({ reason }: { reason: string }) {
  return (
    <>
      <span aria-hidden="true">–</span>
      <span className="vh">{reason}</span>
    </>
  );
}

// The locale is fixed: the browser has to print what the build printed.
const digits = (n: number) => n.toLocaleString("en-US");
const figure = (n: number | null | undefined) =>
  n == null ? <Missing reason="not available" /> : digits(n);

const { profile, challenges, syncedOn } = SNAPSHOT;

const FIGURES: [label: string, value: ReactNode][] = [
  ["Rank", profile.rank],
  [
    "Global rank",
    profile.ranking == null ? (
      <Missing reason="not ranked" />
    ) : (
      `#${digits(profile.ranking)}`
    ),
  ],
  ["User owns", figure(profile.user_owns)],
  ["Root owns", figure(profile.system_owns)],
  [
    "Challenges solved",
    challenges?.total
      ? `${digits(challenges.solved)} of ${digits(challenges.total)}`
      : figure(challenges?.solved),
  ],
];

/** The figures on the Hack The Box profile, as of the last daily sync. */
export default function ProfileBand() {
  return (
    <section className="band band--thin on-white" aria-labelledby="profile-h">
      <div className="wrap">
        <h2 className="vh" id="profile-h">
          Profile
        </h2>
        <dl className="figs">
          {FIGURES.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <p className="figs-note">
          <TextLink href={SITE_META.social.hackthebox}>
            Verify on Hack The Box
          </TextLink>
          <span>{`Synced ${syncedOn}`}</span>
        </p>
      </div>
    </section>
  );
}
