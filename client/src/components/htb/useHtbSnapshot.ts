// Loads the daily-synced Hack The Box snapshot, and tells "still loading" apart
// from "did not load" so the page can print an honest state for each.

import { useEffect, useState } from "react";
import type { HtbStats } from "@/lib/htb";

export type SnapshotStatus = "loading" | "ready" | "error";

export interface HtbSnapshot {
  status: SnapshotStatus;
  data: HtbStats | null;
}

export function useHtbSnapshot(): HtbSnapshot {
  const [snapshot, setSnapshot] = useState<HtbSnapshot>({
    status: "loading",
    data: null,
  });
  useEffect(() => {
    const ctrl = new AbortController();
    fetch("/assets/htb-stats.json", { signal: ctrl.signal })
      .then(res => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        // GitHub Pages answers a missing file with an HTML page, which fails here.
        return res.json();
      })
      .then((json: HtbStats | null) => {
        if (!json?.profile?.rank) throw new Error("snapshot has no profile");
        setSnapshot({ status: "ready", data: json });
      })
      .catch(() => {
        if (!ctrl.signal.aborted) setSnapshot({ status: "error", data: null });
      });
    return () => ctrl.abort();
  }, []);
  return snapshot;
}
