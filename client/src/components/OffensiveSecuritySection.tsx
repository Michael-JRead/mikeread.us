import { Link } from "wouter";
import { ArrowRight } from "lucide-react";
import { htbRank, productCount, writeUpCount } from "virtual:site-facts";
import { products } from "virtual:site-facts/products";
import SectionHeader from "./SectionHeader";

const LINK =
  "text-red-300 underline decoration-red-500/40 underline-offset-4 hover:text-red-200";

export default function OffensiveSecuritySection() {
  return (
    <section id="offensive-security" className="py-20 relative scroll-mt-16">
      <div className="container mx-auto px-4">
        <div className="max-w-5xl mx-auto">
          <SectionHeader
            index="04"
            eyebrow="offensive security"
            title="Published CVEs"
          />

          <p className="leading-loose text-gray-300">
            {/* scripts/check-dist.mjs compares data-fact values with the data. */}
            In <span data-fact="products">{productCount}</span> open-source
            products:{" "}
            {products.map((p, i) => (
              <span key={p.key}>
                {i > 0 && ", "}
                <Link
                  href={`/offensive-security?vendor=${p.key}`}
                  className={LINK}
                >
                  {p.name}
                </Link>
              </span>
            ))}
            .
          </p>
          <p className="mt-6">
            <Link
              href="/offensive-security"
              className={`inline-flex items-center gap-2 ${LINK}`}
            >
              All published CVEs
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </p>

          <p className="mt-10 border-t border-slate-800 pt-6 text-gray-300">
            <Link href="/hackthebox" className={LINK}>
              Hack The Box
            </Link>
            : {writeUpCount} write-ups of retired machines. Current rank:{" "}
            {htbRank}.
          </p>
        </div>
      </div>
    </section>
  );
}
