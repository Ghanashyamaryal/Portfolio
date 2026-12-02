import { useRef } from "react";
import { Link } from "react-router-dom";
import Page from "../components/layout/Page";
import { GridLines } from "../components/ui/Primitives";
import { useStation } from "../lib/stage";

export default function NotFound() {
  const ref = useRef(null);
  useStation(ref, ({ vw, vh }) => ({ x: vw * 0.5, y: vh * 0.95, h: Math.min(vh * 0.42, 380), pose: "think", rotY: 0.2 }));
  return (
    <Page>
      <section ref={ref} className="relative grid h-screen place-items-center overflow-hidden px-page text-center">
        <GridLines />
        <div className="relative -mt-[18vh]">
          <h1 className="text-[clamp(5rem,16vw,18rem)] font-medium leading-none tracking-[-0.06em]">Oops!</h1>
          <p className="mt-4 t-text">This page wandered off. Let&apos;s get you back.</p>
          <Link to="/" className="link-u mt-6 inline-block t-text">
            Take me home →
          </Link>
        </div>
      </section>
    </Page>
  );
}
