import NewTabNote from "@/components/NewTabNote";
import PlainText from "@/components/PlainText";
import TextLink from "@/components/TextLink";
import { ArrowOut, FilePicture } from "@/components/pictures";

const OPERATED = [
  { group: "recon", tools: ["nmap", "ffuf", "gobuster", "amass", "nuclei"] },
  { group: "web", tools: ["burp suite", "sqlmap", "wfuzz"] },
  {
    group: "ad-network",
    tools: ["bloodhound", "impacket", "netexec", "responder"],
  },
  { group: "loot", tools: ["hashcat", "john"] },
  { group: "exploit", tools: ["metasploit", "pwntools", "sliver"] },
];

/** Tools, kept apart by whether they were built, contributed to or only used. */
export default function Arsenal() {
  return (
    <section
      className="band band--ref"
      id="arsenal"
      aria-labelledby="arsenal-h"
    >
      <div className="wrap">
        <div className="sec-h">
          <h2 id="arsenal-h">Arsenal</h2>
        </div>
        <div className="cards">
          <article className="card card--7">
            <span className="tile-k">Authored</span>
            <h3>
              <a
                href="https://github.com/Michael-JRead/Secrethound"
                target="_blank"
                rel="noopener"
              >
                SecretHound
                <NewTabNote />
              </a>
            </h3>
            <ArrowOut />
            <p>
              <PlainText text="Offline, zero-dependency loot analyzer — 300+ AD/Kerberos/ADCS detectors correlate dumps, potfiles & configs into a ranked, OSCP+-legal attack path" />
            </p>
            <FilePicture before={[74]} after={[52]} />
          </article>
          <article className="card card--5 on-sand">
            <span className="tile-k">Contributed</span>
            <h3>
              <a
                href="https://github.com/BaaRai/ARTEX"
                target="_blank"
                rel="noopener"
              >
                ARTEX
                <NewTabNote />
              </a>
            </h3>
            <ArrowOut />
            <p>
              <PlainText text="Self-hosted AI pentesting platform — an LLM planner drives real tools, ties each finding to captured HTTP evidence, and gates actions behind scope rules and approvals" />
            </p>
            <TextLink href="https://github.com/BaaRai/ARTEX/pull/328">
              {"Merged PR #328\u00a0— provider-refusal reporting"}
            </TextLink>
          </article>
          <article className="card on-dark">
            <span className="tile-k">Operated</span>
            <ul className="kit">
              {OPERATED.map(({ group, tools }) => (
                <li key={group}>
                  <h4>{group}</h4>
                  <ul>
                    {tools.map(tool => (
                      <li key={tool}>{tool}</li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          </article>
        </div>
      </div>
    </section>
  );
}
