import Image from "next/image";
import Link from "next/link";
import { TopBar } from "@/app/TopBar";
import { shareCard } from "@/app/site";
import { Contact } from "@/atelier/Contact";
import { Arrow } from "@/atelier/Arrow";
import { StoryIndex } from "@/app/work/[slug]/Reader";
import { Listen } from "./Listen";
import "../../atelier.css";
import "../../work/[slug]/case.css";
import "./post.css";

const title = "How we made Offbeat squelch";
const description = "One bass line, four sounds. Hear what happens when you bend the pitch and move the filter in our browser drum machine.";
const path = "/blog/offbeat/";
const image = {
  url: "/media/offbeat/studio.webp",
  width: 1440,
  height: 900,
  alt: "The Acid test pattern in Offbeat with Squelch selected above the bass keys",
};

export const metadata = {
  title: title + ", Build Different",
  description,
  alternates: { canonical: path },
  openGraph: { ...shareCard(title, path, description, image), type: "article" },
};

const headings = ["The note that talks", "Bending the pitch", "Your turn"];

export default function OffbeatPost() {
  return (
    <div className="atelier case acidPost" id="top">
      <TopBar />
      <main>
        <article>
          <header className="caseHead">
            <div className="caseMeta">
              <Link href="/work/offbeat/" prefetch={false}><Arrow angle={180} /> Offbeat project</Link>
              <time dateTime="2026-12-20">20 December 2026</time>
            </div>
            <h1>How we made<br />Offbeat <i>squelch.</i></h1>
            <p className="standfirst">
              We’d built a drum machine you could play in a browser. The kicks had weight
              and the hi-hats ticked along nicely. The bass was a bit too polite.
            </p>
            <Listen />
          </header>
          <div className="reading">
            <StoryIndex headings={headings} />
            <div className="chapters">
              <section id="chapter-1">
                <h2>{headings[0]}</h2>
                <p>Play Squelch, then Bubble. The drummer hasn’t moved an inch. Even the bass player’s fingers are in the same places. What changes is the shape of each note.</p>
                <p>Try saying “ow” slowly, holding the same pitch. Your mouth changes which parts of the sound ring out. A filter gives us a similar trick with a synth.</p>
                <p>In Offbeat we start with a bright, buzzy wave. A low-pass filter takes the top off it. Turn up resonance and the frequencies just around the cutoff start to whistle. Now move that cutoff while the note plays.</p>
                <p>For Squelch, we open the filter wide and bring it down quickly. For Bubble, we open it twice in the space of one note. That little second lift is what you’re hearing.</p>
              </section>
              <section id="chapter-2">
                <h2>{headings[1]}</h2>
                <p>Zap starts high and dives through the written note, landing two octaves below it. At 124 beats a minute the whole thing can be over in a fraction of a second.</p>
                <p>Melt takes the scenic route. The pitch drops an octave while the filter opens, so the sound gets brighter as it gets lower. Hold the last note across a couple of steps to hear the two moving in opposite directions.</p>
                <figure className="studioShot">
                  <Image src={image.url} width={image.width} height={image.height} alt={image.alt} />
                  <figcaption>The bottom row holds the bass notes. The little arrows mark slides into the next note.</figcaption>
                </figure>
              </section>
              <section id="chapter-3">
                <h2>{headings[2]}</h2>
                <p>Open Studio, choose <strong>04 Acid test</strong> and press <strong>Play loop</strong>. In Bass, pick Squelch. Drag Cutoff down until the bass almost disappears, then bring it back up slowly.</p>
                <p>Here’s the bit we like. Choose <strong>Edit step</strong>, tap the very last square in the bass row and give just that note a Zap. Leave the rest alone. Every time the loop comes round you’ll hear it kick you back into the first beat.</p>
                <a className="visit" href="/offbeat/">Play Offbeat <Arrow /></a>
              </section>
            </div>
          </div>
        </article>
      </main>
      <Contact />
    </div>
  );
}
