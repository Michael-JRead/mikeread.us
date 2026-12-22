import { cveIdCount, writeUpCount } from "virtual:site-facts";
import Page from "@/components/Page";
import { TITLES, useDocumentTitle } from "@/lib/titles";
import type { PageProps } from "@/routes";

export default function NotFound({ path }: Pick<PageProps, "path">) {
  useDocumentTitle(TITLES.notFound);
  return (
    <Page closing={false}>
      <section className="lost on-dark" aria-labelledby="page-h">
        <div className="wrap grid">
          <div className="lost-say">
            <h1 className="count" id="page-h">
              <strong>404</strong> <span>This page does not exist</span>
            </h1>
            {/* 404.html stands in for every missing page, so the address is
                known only in the browser. Until then its line stays empty. */}
            <p className="lost-path num">{path === "/404" ? "\u00a0" : path}</p>
          </div>
          <ul className="lost-links">
            <li>
              <a href="/">Home</a>
            </li>
            <li>
              <a href="/offensive-security/">
                {`${cveIdCount} published CVE IDs`}
              </a>
            </li>
            <li>
              <a href="/hackthebox/">{`${writeUpCount} Hack The Box write-ups`}</a>
            </li>
            <li>
              <a href="/credentials/">Credentials</a>
            </li>
          </ul>
        </div>
      </section>
    </Page>
  );
}
