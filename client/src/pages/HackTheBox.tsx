import { useEffect, useRef } from "react";
import { Link } from "wouter";
import { useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, Bug, ExternalLink } from "lucide-react";
import { SITE_META } from "@/data/siteContent";
import Navbar from "@/components/Navbar";
import SkipLink from "@/components/SkipLink";
import Footer from "@/components/Footer";
import {
  FOCUS_RING,
  ICON,
  NewTabNote,
  SECTION_SCROLL_MT,
  TOUCH_HIT,
  newTab,
  useNavHeight,
} from "@/components/dossier/shared";
import { CategoryCoverage } from "@/components/htb/CategoryCoverage";
import { MachineIndex } from "@/components/htb/MachineIndex";
import { ProfileBand } from "@/components/htb/ProfileBand";
import { ROWS } from "@/components/htb/machines";
import { useHtbSnapshot } from "@/components/htb/useHtbSnapshot";
import { useMachineIndex } from "@/components/htb/useMachineIndex";

function PageHeader() {
  return (
    <div className="pt-12 md:pt-14">
      <Link
        href="/"
        className={`inline-flex min-h-6 items-center gap-2 rounded-sm font-mono text-xs uppercase tracking-[0.2em] text-slate-300 hover:text-white ${TOUCH_HIT} ${SECTION_SCROLL_MT} ${FOCUS_RING}`}
      >
        <ArrowLeft size={ICON.lg} aria-hidden="true" />
        cd ~/portfolio
      </Link>
      <p className="section-eyebrow mt-8">
        <span className="text-slate-400">//</span> htb dossier
      </p>
      <h1 className="mt-2 text-4xl font-bold tracking-tight text-white md:text-5xl">
        Hack The Box
      </h1>
      {/* One line from lg up. max-w-3xl would fit it by 30px in Geist but not in a
          wider fallback font, and the page would jump when the web font lands. */}
      <p className="mt-3 max-w-4xl text-sm text-slate-300 md:text-base">
        Write-ups of retired Hack The Box machines, with rank and solve counts
        synced daily from my profile.
      </p>
      <div className="section-rule mt-6" />
    </div>
  );
}

function ClosingBand() {
  return (
    <div className="mt-12 flex flex-col gap-4 rounded-lg border border-red-500/20 bg-slate-900/30 p-4 md:flex-row md:items-center md:p-5">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <Bug size={28} aria-hidden="true" className="shrink-0 text-red-400" />
        <div className="min-w-0">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-slate-400">
            See also
          </p>
          <p className="mt-0.5 text-sm text-slate-200">
            Offensive Security: published CVEs, methodology and tooling
          </p>
          <Link
            href="/offensive-security"
            className={`mt-1 inline-flex min-h-6 items-center gap-1.5 rounded-sm font-mono text-xs uppercase tracking-[0.12em] text-rose-300 hover:text-rose-200 ${TOUCH_HIT} ${SECTION_SCROLL_MT} ${FOCUS_RING}`}
          >
            Open research dossier
            <ArrowRight size={ICON.md} aria-hidden="true" />
          </Link>
        </div>
      </div>
      <div className="flex flex-col gap-2 sm:flex-row">
        <a
          href={SITE_META.social.hackthebox}
          {...newTab}
          className={`inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-red-600 px-5 text-sm font-medium text-white hover:bg-red-500 ${SECTION_SCROLL_MT} ${FOCUS_RING}`}
        >
          Verify on HTB
          <ExternalLink size={ICON.lg} aria-hidden="true" />
        </a>
        <Link
          href="/"
          className={`inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-slate-600 bg-transparent px-5 text-sm text-slate-200 hover:border-slate-400 hover:text-white ${SECTION_SCROLL_MT} ${FOCUS_RING}`}
        >
          <ArrowLeft size={ICON.lg} aria-hidden="true" />
          Back to Portfolio
        </Link>
      </div>
    </div>
  );
}

export default function HackTheBox() {
  const rootRef = useRef<HTMLDivElement>(null);
  // Before useMachineIndex: a deep link scrolls below the measured navbar.
  const navH = useNavHeight(rootRef);
  const { status, data } = useHtbSnapshot();
  const api = useMachineIndex();
  const reduced = useReducedMotion() ?? false;

  useEffect(() => {
    const prev = document.title;
    document.title = "Hack The Box — Michael Read";
    return () => {
      document.title = prev;
    };
  }, []);

  return (
    <div ref={rootRef} className="page-gradient flex min-h-screen flex-col">
      <SkipLink />
      <div className="site-grid" aria-hidden="true" />
      <div className="site-grain" aria-hidden="true" />
      <Navbar />

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 focus:outline-none"
      >
        <div className="container mx-auto px-4 pb-16">
          <div className="mx-auto max-w-6xl">
            <PageHeader />
            <ProfileBand
              status={status}
              data={data}
              count={ROWS.length}
              onJump={api.arriveAtIndex}
            />
            <MachineIndex api={api} navH={navH} reduced={reduced} />
            <CategoryCoverage
              status={status}
              categories={data?.challengeCategories}
            />
            <ClosingBand />
          </div>
        </div>
      </main>

      <Footer />
      <NewTabNote />
    </div>
  );
}
