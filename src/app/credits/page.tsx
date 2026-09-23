import { TopBar } from "@/app/TopBar";
import { shareCard } from "@/app/site";

const description = "The third party 3D models and textures used on the Build Different site, with their authors and licences.";
export const metadata = {
  title: "Credits, Build Different",
  description,
  alternates: { canonical: "/credits/" },
  openGraph: shareCard("Credits, Build Different", "/credits/", description),
};

const CC_BY = "https://creativecommons.org/licenses/by/4.0/";
/** Attribution the CC BY models require, kept in step with public/CREDITS.md. */
const CREDITS: { h: string; items: { what: string; by: string; byUrl: string; src: string; licence: string; licenceUrl?: string; note: string }[] }[] = [
  { h: "3D models", items: [
    { what: "The Punishment, a study of Farnese Hercules", by: "Deepak C C", byUrl: "https://sketchfab.com/DeepakCC", src: "https://sketchfab.com/3d-models/the-punishment-a-study-of-farnese-hercules-0b36d63fd4e44ab6b59088438d4da441", licence: "CC BY 4.0", licenceUrl: CC_BY, note: "The statue. Marble material, a modesty drape, decimation and texture baking added by Build Different." },
    { what: "Marble Pillar", by: "Louqeekon", byUrl: "https://sketchfab.com/Louqeekon", src: "https://sketchfab.com/3d-models/marble-pillar-9ef9d44ee3624b32a62cd5ba7ab20cbf", licence: "CC BY 4.0", licenceUrl: CC_BY, note: "Decimated and recompressed for the web." },
    { what: "MacBook Laptop", by: "Issac Ghazanfar", byUrl: "https://sketchfab.com/sheshhh", src: "https://sketchfab.com/3d-models/macbook-laptop-7ceb46a1425b475fa7f6bf192e01ed74", licence: "CC BY 4.0", licenceUrl: CC_BY, note: "Split into base and lid, screen replaced by a live surface." },
  ]},
  { h: "Environment and textures", items: [
    { what: "Brown Photostudio 02", by: "Poly Haven", byUrl: "https://polyhaven.com", src: "https://polyhaven.com/a/brown_photostudio_02", licence: "CC0", note: "The light on Atlas." },
    { what: "Marble 01", by: "Poly Haven", byUrl: "https://polyhaven.com", src: "https://polyhaven.com/a/marble_01", licence: "CC0", note: "Used on the service cards." },
  ]},
];

export default function CreditsPage() {
  return (
    <main className="wp wp--article">
      <TopBar />
      <header className="wp__head wp__head--article">
        <h1 className="wp__title">Credits</h1>
        <p className="wp__intro">The third party work this site is built with. Atlas and the temple were bought under the Sketchfab Standard licence.</p>
      </header>
      <article className="wp__body">
        {CREDITS.map((sec) => (
          <section key={sec.h}>
            <h2>{sec.h}</h2>
            {sec.items.map((c) => (
              <p key={c.what}>
                <a href={c.src} target="_blank" rel="noopener">{c.what}</a> by <a href={c.byUrl} target="_blank" rel="noopener">{c.by}</a>, {c.licenceUrl ? <a href={c.licenceUrl} target="_blank" rel="noopener">{c.licence}</a> : c.licence}. {c.note}
              </p>
            ))}
          </section>
        ))}
      </article>
    </main>
  );
}
