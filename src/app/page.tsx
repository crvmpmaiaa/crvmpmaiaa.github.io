import { Contact } from "@/atelier/Contact";
import { Services } from "@/atelier/Services";
import { Opening } from "@/atelier/Opening";
import { shareCard, SITE_TITLE, SITE_DESCRIPTION } from "./site";
import "./atelier.css";

export const metadata = {
  alternates: { canonical: "/" },
  openGraph: shareCard(SITE_TITLE, "/", SITE_DESCRIPTION, {
    url: "/atelier/touch.webp",
    width: 1672,
    height: 941,
    alt: "A mason reaches towards a winged messenger above a city.",
  }),
};

export default function Page() {
  return (
    <main className="atelier" id="top">
      <a className="skip-link" href="#services">
        Skip to services
      </a>
      <Opening />
      <Services />
      <Contact />
    </main>
  );
}
