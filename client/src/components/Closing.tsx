import { SITE_META } from "@/data/siteContent";
import MessageButton from "./MessageButton";

/** The band that ends every page but 404, as the last thing inside <main>. */
export default function Closing({ id }: { id?: string }) {
  return (
    <section className="end on-red" id={id} aria-labelledby="talk">
      <div className="wrap grid">
        <h2 id="talk">Let’s talk</h2>
        <div className="end-act">
          <p>{SITE_META.availability}</p>
          <MessageButton className="btn--white" />
        </div>
      </div>
    </section>
  );
}
