import { TopBar } from "@/app/TopBar";
import { shareCard } from "@/app/site";
import { PORTFOLIO } from "@/portal/work";
import { WorkGrid } from "./WorkGrid";
import { WorkPin } from "./WorkPin";
import { Footer } from "@/footer/Footer";

const description = "Sites, apps and systems built by Build Different: portfolios, product sites, iOS apps and sites for trades and local businesses.";
export const metadata = {
  title: "Work, Build Different",
  description,
  alternates: { canonical: "/work/" },
  openGraph: shareCard("Work, Build Different", "/work/", description),
};

/** The work page: heading and a line, then each selected project as a large preview with tags, name, line and a link to its story, then the footer. */
export default function WorkPage() {
  return (
    <>
    <main className="wp">
      <TopBar />
      <header className="wp__head">
        <h1 className="wp__title">Work built<br />to stand.</h1>
        <p className="wp__intro">Sites, apps and systems for people who needed the thing to hold up: read well, load fast, and still look right in five years.</p>
      </header>
      <h2 className="wp__sub">Selected projects</h2>
      <WorkGrid projects={PORTFOLIO} />
      <WorkPin />
    </main>
    <Footer />
    </>
  );
}
