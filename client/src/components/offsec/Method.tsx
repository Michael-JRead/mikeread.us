import { useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import PlainText from "@/components/PlainText";

// Two very different disciplines, each with its own playbook: the source-driven
// research that the CVE IDs above come from, and scoped bug bounty testing.
const TRACKS = [
  {
    key: "oss",
    label: "Open-source research",
    sub: "Source-driven CVE hunting · coordinated disclosure",
    frameworks: "ISO/IEC 29147 · 30111",
    steps: [
      {
        name: "Read the source",
        desc: "Pick widely-deployed OSS and review its security-sensitive paths — TLS integration, authentication and authorization, deserialization, and resource limits.",
      },
      {
        name: "Find the defect in code",
        desc: "Trace the flaw to a specific method and commit, and confirm it's a framework defect present on the latest release and main — not application misuse.",
      },
      {
        name: "Build a reproducer",
        desc: "Stand up a self-contained PoC — often a Dockerized victim and attacker — with minimal dependencies and deterministic, verbatim output.",
      },
      {
        name: "Disclose responsibly",
        desc: "Email the vendor's security team privately with the write-up, PoC, severity assessment, and a suggested fix; hold the details under embargo.",
      },
      {
        name: "Drive the fix & CVE",
        desc: "Clarify the mechanism with maintainers, verify the patch actually closes it, and see it through to a merged fix and an assigned CVE.",
      },
    ],
  },
  {
    key: "bounty",
    label: "Bug bounties",
    sub: "Scoped programs · web, API & cloud targets",
    frameworks: "PTES · OWASP WSTG · MITRE ATT&CK",
    steps: [
      {
        name: "Scope & rules of engagement",
        desc: "Read the program policy end to end — in-scope assets, exclusions, safe harbor, and reward tiers — so every test stays inside the lines.",
      },
      {
        name: "Recon & attack surface",
        desc: "Enumerate subdomains, discover content and endpoints, fingerprint the stack, and mine JavaScript and historical URLs for the surface others walk past.",
      },
      {
        name: "Vulnerability discovery",
        desc: "Hunt high-impact classes first — broken access control (IDOR/BOLA), auth and session flaws, injection, SSRF, and business-logic abuse — not low-signal noise.",
      },
      {
        name: "Validate & prove impact",
        desc: "Turn a finding into a minimal, safe proof of concept, score it honestly with CVSS, and never touch another user's data.",
      },
      {
        name: "Report & follow through",
        desc: "One clear bug per report — repro steps, impact, remediation — then work the triage thread until it's confirmed and resolved.",
      },
    ],
  },
];

/** One playbook per tab. The arrow keys, Home and End move between them. */
export default function Method() {
  const [selected, setSelected] = useState(0);
  const tabs = useRef<HTMLDivElement>(null);

  const onKeyDown = (event: KeyboardEvent) => {
    const last = TRACKS.length - 1;
    const to = {
      ArrowLeft: selected === 0 ? last : selected - 1,
      ArrowRight: selected === last ? 0 : selected + 1,
      Home: 0,
      End: last,
    }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    setSelected(to);
    tabs.current!.querySelectorAll("button")[to].focus();
  };

  return (
    <section
      className="band band--ref on-white"
      id="methodology"
      aria-labelledby="method-h"
    >
      <div className="wrap">
        <div className="sec-h">
          <h2 id="method-h">How I work</h2>
          <p className="lead">
            Two playbooks: one for source-driven open-source research, one for
            scoped bug bounty programs.
          </p>
        </div>
        <div
          className="tabs"
          role="tablist"
          aria-label="Methodology tracks"
          ref={tabs}
          onKeyDown={onKeyDown}
        >
          {TRACKS.map(({ key, label, sub }, i) => (
            <button
              key={key}
              type="button"
              className="tab"
              role="tab"
              id={`tab-${key}`}
              aria-selected={i === selected}
              aria-controls={`panel-${key}`}
              tabIndex={i === selected ? 0 : -1}
              onClick={() => setSelected(i)}
            >
              <b>{label}</b>
              <span>{sub}</span>
            </button>
          ))}
        </div>
        {TRACKS.map(({ key, label, frameworks, steps }, i) => (
          <div
            key={key}
            className="panel"
            role="tabpanel"
            id={`panel-${key}`}
            aria-labelledby={`tab-${key}`}
            tabIndex={0}
            hidden={i !== selected}
          >
            <h3 className="panel-h">{label}</h3>
            <p>{frameworks}</p>
            <ol className="steps-l">
              {steps.map(({ name, desc }) => (
                <li key={name}>
                  <h4>{name}</h4>
                  <p>
                    <PlainText text={desc} />
                  </p>
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
    </section>
  );
}
