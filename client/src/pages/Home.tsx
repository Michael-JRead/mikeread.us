import Page from "@/components/Page";
import Career from "@/components/home/Career";
import Company from "@/components/home/Company";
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
      <Company />
      <Tiles />
      <Career />
    </Page>
  );
}
