import { preload } from "react-dom";
import MessageButton from "@/components/MessageButton";
import ProfileLinks from "@/components/ProfileLinks";
import { SITE_META } from "@/data/siteContent";

/** client/public/assets/portrait-{width}.{avif,webp}: cut out, on a transparent ground. */
const portrait = (type: "avif" | "webp") =>
  [520, 760, 1000].map(w => `/assets/portrait-${w}.${type} ${w}w`).join(", ");
const SIZES =
  "(min-width:40rem) min(37.5vw,37rem), (min-width:30rem) 50vw, (min-width:16rem) 56vw, 100vw";

export default function Hero() {
  // The largest thing on the first screen, so the build moves this to the <head>.
  preload("/assets/portrait-760.avif", {
    as: "image",
    type: "image/avif",
    imageSrcSet: portrait("avif"),
    imageSizes: SIZES,
    fetchPriority: "high",
  });

  return (
    <section className="hero" id="hero">
      <div className="wrap grid">
        <div className="hero-say" id="about">
          <h1 className="hero-claim">
            <span>Trusted software</span> <span>has flaws.</span>{" "}
            <span>I found a few.</span>
          </h1>
          <p className="lead">
            {`I’m ${SITE_META.fullName}, a ${SITE_META.role} with nine years in security and network engineering.`}
          </p>
          <div className="hero-act">
            <MessageButton id="cta" />
            <ProfileLinks />
          </div>
        </div>
        <figure className="hero-pt">
          <picture>
            <source type="image/avif" srcSet={portrait("avif")} sizes={SIZES} />
            <source type="image/webp" srcSet={portrait("webp")} sizes={SIZES} />
            <img
              src="/assets/portrait-760.webp"
              width={1000}
              height={1500}
              alt={SITE_META.fullName}
              fetchPriority="high"
              decoding="async"
            />
          </picture>
        </figure>
      </div>
    </section>
  );
}
