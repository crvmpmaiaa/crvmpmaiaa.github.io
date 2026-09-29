import { TopBar } from "@/app/TopBar";
import { shareCard } from "@/app/site";
import { notFound } from "next/navigation";
import { ALL_PROJECTS } from "@/portal/work";
import { STORIES, type Screen } from "../stories";
import { Footer } from "@/footer/Footer";
import { WorkPin } from "../WorkPin";

/** One page per project. Jack writes the story here; the live site is linked from here, not from the grid. */
export function generateStaticParams() {
  return ALL_PROJECTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = ALL_PROJECTS.find((x) => x.slug === slug);
  if (!p) return { title: "Work, Build Different" };
  const title = `${p.name}, Build Different`;
  return {
    title,
    description: p.line,
    alternates: { canonical: `/work/${p.slug}/` },
    openGraph: shareCard(title, `/work/${p.slug}/`, p.line, { url: p.site, width: 1440, height: 900, alt: p.alt }),
  };
}

/** the address as a visitor would type it */
const host = (url: string) => url.replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/$/, "");

/**
 * A case study: the name at wordmark scale with the facts beside it, the site in a browser window, then the story
 * with each heading held in the left column while its text runs on the right. Screens from the build stand in a
 * phone on a lit stage. The next project closes the page.
 */
export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = ALL_PROJECTS.find((x) => x.slug === slug);
  if (!p) notFound();
  const i = ALL_PROJECTS.indexOf(p);
  const next = ALL_PROJECTS[(i + 1) % ALL_PROJECTS.length];
  const address = p.url ? host(p.url) : "";
  return (
    <>
    <main className="wp cs">
      <TopBar />
      <header className="cs__head">
        <a className="wp__back" href="/work">&larr; All work</a>
        <h1 className="cs__title">{p.name}</h1>
        <p className="cs__intro">{p.line}</p>
        <dl className="cs__facts">
          <div><dt>Type</dt><dd>{p.kind}</dd></div>
          <div><dt>Scope</dt><dd className="cs__tags">{p.tags.join(", ")}</dd></div>
          <div>
            <dt>Live site</dt>
            <dd>{p.url ? <a href={p.url} target="_blank" rel="noreferrer">{address}<Arrow /></a> : "Private build, no public link"}</dd>
          </div>
        </dl>
      </header>

      <figure className="cs__cover">
        <div className="cs__window">
          <div className="cs__chrome" aria-hidden="true">
            <span className="cs__dots"><i /><i /><i /></span>
            <span className="cs__url">{address || "Private build"}</span>
          </div>
          <img src={p.site} alt={p.alt} width={1440} height={900} />
        </div>
      </figure>

      <article className="cs__body">
        {(STORIES[p.slug]?.sections ?? []).map((sec) => (
          <section className="cs__section" key={sec.h}>
            <h2 className="cs__h">{sec.h}</h2>
            <div className="cs__text">{sec.ps.map((t, k) => <p key={k}>{t}</p>)}</div>
            {sec.screens && <Screens screens={sec.screens} name={p.name} />}
          </section>
        ))}
        {p.url && (
          <p className="cs__visit"><a className="cta" href={p.url} target="_blank" rel="noreferrer">Visit the live site</a></p>
        )}
      </article>

      <a className="cs__next" href={`/work/${next.slug}`}>
        <span className="cs__next-label">Next project</span>
        <span className="cs__next-name">{next.name}<Arrow /></span>
        <span className="cs__next-img" aria-hidden="true"><img src={next.site} alt="" width={1440} height={900} loading="lazy" /></span>
      </a>
      <WorkPin />
    </main>
    <Footer />
    </>
  );
}

/** screens from the build, each in a phone on a lit stage */
function Screens({ screens, name }: { screens: Screen[]; name: string }) {
  return (
    <ul className={`cs__screens${screens.length === 1 ? " cs__screens--one" : ""}`} aria-label={`Screens from ${name}`}>
      {screens.map((s) => (
        <li key={s.src}>
          <figure className="cs__screen">
            <span className="phone">
              <span className="phone__screen"><img src={s.src} alt={s.alt} width={1290} height={2796} loading="lazy" /></span>
              <span className="phone__island" aria-hidden="true" />
            </span>
            <figcaption>{s.caption}</figcaption>
          </figure>
        </li>
      ))}
    </ul>
  );
}

function Arrow() {
  return (
    <svg className="cs__arrow" viewBox="0 0 20 12" width="20" height="12" aria-hidden="true" focusable="false">
      <path d="M0 6h18.5M13.5 1l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}
