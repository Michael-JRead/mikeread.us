import Page from "@/components/Page";
import Career from "@/components/home/Career";
import Example from "@/components/home/Example";
import Hero from "@/components/home/Hero";
import Record from "@/components/home/Record";
import Tiles from "@/components/home/Tiles";
import { TITLES, useDocumentTitle } from "@/lib/titles";

export default function Home() {
  useDocumentTitle(TITLES.home);
  return (
    <Page current="/" className="home">
      <Hero />
      <Record />
      <Example />
      <Tiles />
      <Career />
    </Page>
  );
}
