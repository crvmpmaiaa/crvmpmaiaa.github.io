import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TopBar } from "@/app/TopBar";
import { shareCard } from "@/app/site";
import { Arrow } from "@/atelier/Arrow";
import { Contact } from "@/atelier/Contact";
import { ALL_PROJECTS, PORTFOLIO } from "@/portal/work";
import { STORIES } from "../stories";
import { WorkPin } from "../WorkPin";
import { ProjectPreview, StoryIndex } from "./Reader";
import "../../atelier.css";
import "./case.css";

export function generateStaticParams() {
  return ALL_PROJECTS.map((p) => ({ slug: p.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const p = ALL_PROJECTS.find((x) => x.slug === slug);
  if (!p) return { title: "Work, Build Different" };
  const title = `${p.name}, Build Different`;
  const description = STORIES[p.slug].intro;
  return {
    title,
    ...(p.archived && { robots: { index: false } }),
    description,
    alternates: { canonical: `/work/${p.slug}/` },
    openGraph: shareCard(title, `/work/${p.slug}/`, description, {
      url: p.site,
      width: 1440,
      height: 900,
      alt: p.alt,
    }),
  };
}

function Name({ name }: { name: string }) {
  const last = name.lastIndexOf(" ");
  if (last < 0) return name;
  return (
    <>
      {name.slice(0, last)} <i>{name.slice(last + 1)}</i>
    </>
  );
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const p = ALL_PROJECTS.find((x) => x.slug === slug);
  if (!p) notFound();
  const story = STORIES[p.slug];
  const next = PORTFOLIO[(PORTFOLIO.indexOf(p) + 1) % PORTFOLIO.length];
  return (
    <div
      className="atelier case"
      id="top"
      style={{ "--mount": story.colour } as CSSProperties}
    >
      <a className="skip-link" href="#story">
        Skip to the story
      </a>
      <TopBar />
      <main>
        <article>
          <header className="caseHead">
            <div className="caseMeta">
              <Link href="/work/" prefetch={false}>
                <Arrow angle={180} /> All work
              </Link>
              <span>{p.kind}</span>
            </div>
            <div className="caseLead">
              <h1 className={p.name.length > 18 ? "longTitle" : undefined}>
                <Name name={p.name} />
              </h1>
              <div>
                <p>{story.intro}</p>
                {p.url ? (
                  <a
                    className="visit"
                    href={p.url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {p.previewLabel ?? (slug === "offbeat" ? "Play Offbeat" : "Visit live site")} <Arrow />
                  </a>
                ) : (
                  <small>Private system · Sample data shown</small>
                )}
              </div>
            </div>
          </header>
          <ProjectPreview
            name={p.name}
            site={p.site}
            alt={p.alt}
            mobile={p.image}
            app={slug === "ucl"}
          />
          <div className="reading" id="story">
            <StoryIndex headings={story.sections.map((s) => s.h)} />
            <div className="chapters">
              {story.sections.map((section, idx) => (
                <section key={section.h} id={`chapter-${idx + 1}`}>
                  <h2>{section.h}</h2>
                  {section.ps.map((t) => (
                    <p key={t}>{t}</p>
                  ))}
                  {slug === "offbeat" && idx === 2 && (
                    <figure className="beatPreview">
                      <figcaption>Acid test · 124 BPM</figcaption>
                      <audio controls preload="none" src="/offbeat/acid-test.mp3"
                        aria-label="Four Offbeat bass sounds over the same drum pattern" />
                      <Link className="visit" href="/blog/offbeat/" prefetch={false}>
                        On the blog · How we made Offbeat squelch <Arrow />
                      </Link>
                    </figure>
                  )}
                </section>
              ))}
              {p.url && (
                <a
                  className="visit"
                  href={p.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  {p.previewLabel ?? (slug === "offbeat" ? "Play " : "Visit ") + p.name} <Arrow />
                </a>
              )}
            </div>
          </div>
        </article>
        <Link prefetch={false} className="another" href={`/work/${next.slug}/`}>
          <div>
            <span>
              Next project <Arrow angle={0} />
            </span>
            <h2>
              <Name name={next.name} />
            </h2>
          </div>
          <div className="nextImage">
            <Image
              src={next.site}
              alt=""
              width={1440}
              height={900}
              loading="lazy"
            />
          </div>
        </Link>
        <WorkPin />
      </main>
      <Contact />
    </div>
  );
}
