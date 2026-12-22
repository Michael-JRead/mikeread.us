import { writeUpCount } from "virtual:site-facts";
import NewTabNote from "@/components/NewTabNote";
import {
  ArrowGo,
  ArrowOut,
  FilePicture,
  StepsPicture,
} from "@/components/pictures";

export default function Tiles() {
  return (
    <section className="tiles band" id="portfolio" aria-labelledby="more-h">
      <div className="wrap grid">
        <h2 className="vh" id="more-h">
          More of my work
        </h2>
        <a className="tile tile--a on-dark" href="/hackthebox/" data-vt="">
          <span className="tile-k">Hack The Box</span>
          <h3>
            <span>{`${writeUpCount} hacking labs, written up step by step`}</span>
          </h3>
          <ArrowGo />
          <StepsPicture />
        </a>
        <a
          className="tile tile--b on-white"
          href="https://github.com/Michael-JRead/Secrethound"
          target="_blank"
          rel="noopener"
        >
          <span className="tile-k">My open-source tool</span>
          <h3>
            <span>SecretHound finds passwords and keys in files</span>
            <NewTabNote />
          </h3>
          <ArrowOut />
          <FilePicture before={[74, 46]} after={[60, 38]} />
        </a>
      </div>
    </section>
  );
}
