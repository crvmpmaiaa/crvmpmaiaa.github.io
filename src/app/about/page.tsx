import Link from "next/link";
import { TopBar } from "@/app/TopBar";
import { shareCard } from "@/app/site";
import { Footer } from "@/footer/Footer";

const description = "Build Different is a web design and app development studio in Liverpool. Who we are, how we work, and why the site you are on looks like this.";
export const metadata = {
  title: "About us, Build Different",
  description,
  alternates: { canonical: "/about/" },
  openGraph: shareCard("About us, Build Different", "/about/", description),
};

/** About us, in the studio voice. Draft for Jack to go over: every claim here is one the work pages already back up. */
const SECTIONS: { h: string; ps: string[] }[] = [
  { h: "Who we are", ps: [
    "Build Different is a small studio in Liverpool, started by Jack Crump. We design and build websites, apps and the systems behind them, for people who need the thing to hold up.",
    "Design and build happen in one place. The person you talk to is the person making it, so nothing gets lost in a handover.",
  ]},
  { h: "How we work", ps: [
    "We start with how your business actually runs, then build around it. Not the other way round.",
    "Notes come back fast. Most rounds ship the same day.",
    "We test on cheap phones on mobile data, because that is where most of your customers will meet you. If it does not work there, it does not work.",
  ]},
  { h: "Who we build for", ps: [
    "A novelist and filmmaker. A magician who plays Premier League clubs. A pension software startup. A boxing gym, a groundworks contractor, a removals firm and a coach with clients on three continents. One page sites, product sites, and an iOS app with a back office behind it.",
  ]},
  { h: "Why the site looks like this", ps: [
    "Our stonemason carries a hammer and a chisel. On his bench sits a laptop. We wanted to show what making something by hand looks like in a digital studio.",
    "It is also the pitch. If a browser can do this, it can do whatever your site needs.",
  ]},
];

export default function AboutPage() {
  return (
    <>
    <main className="wp wp--article">
      <TopBar />
      <header className="wp__head wp__head--article">
        <h1 className="wp__title">About us</h1>
        <p className="wp__intro">A small studio in Liverpool. Websites, apps and 3D, built to last.</p>
      </header>
      <article className="wp__body">
        {SECTIONS.map((sec) => (
          <section key={sec.h}>
            <h2>{sec.h}</h2>
            {sec.ps.map((t, i) => <p key={i}>{t}</p>)}
          </section>
        ))}
        <p><Link prefetch={false} className="cta" href="/work">See the work</Link></p>
      </article>
    </main>
    <Footer />
    </>
  );
}
