import Page from "../components/layout/Page";
import Hero from "../components/home/Hero";
import Intro from "../components/home/Intro";
import SelectedWork from "../components/home/SelectedWork";
import Laptop from "../components/home/Laptop";
import GoodCompany from "../components/home/GoodCompany";
import SketchToCode from "../components/home/SketchToCode";
import Process from "../components/home/Process";

export default function Home() {
  return (
    <Page>
      <Hero>{(turn) => <Intro reveal={turn} />}</Hero>
      <SelectedWork />
      <Laptop />
      <GoodCompany />
      <SketchToCode />
      <Process />
    </Page>
  );
}
