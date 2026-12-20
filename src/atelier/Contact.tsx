import { Arrow } from "./Arrow";
import Link from "next/link";
import { SITE_EMAIL, SITE_PHONE } from "@/app/site";

export function Contact() {
  return (
    <footer className="newContact" id="contact">
      <h2>
        Let’s build something
        <br />
        <i>worthy of your name.</i>
      </h2>
      <a
        className="pill"
        href="https://calendar.app.google/nEeqRH1jn8LBGVUQ9"
        target="_blank"
        rel="noopener"
      >
        Book a call <Arrow />
      </a>
      <div>
        <a href={"mailto:" + SITE_EMAIL}>{SITE_EMAIL}</a>
        <a href={"https://wa.me/" + SITE_PHONE.slice(1)}>
          WhatsApp <Arrow />
        </a>
      </div>
      <nav aria-label="Footer">
        <Link prefetch={false} href="/">
          Build Different
        </Link>
        <Link prefetch={false} href="/work/">
          All work
        </Link>
        <Link prefetch={false} href="/about/">
          Studio
        </Link>
        <Link prefetch={false} href="/credits/">
          Credits
        </Link>
        <a href="#top">
          Back to top <Arrow angle={-90} />
        </a>
      </nav>
    </footer>
  );
}
