import Link from "next/link";
import { Hero } from "@/hero/Hero";
import { Footer } from "@/footer/Footer";

export const metadata = {
  title: "3D Experiences, Build Different",
  alternates: { canonical: "/services/3d-experiences/" },
};

export default function Page() {
  return (
    <>
      <a className="skip-link" href="#contact">
        Skip to contact
      </a>
      <link
        rel="preload"
        as="image"
        href="/images/mobile/statue-full.webp"
        media="(max-width: 820px)"
      />
      <link
        rel="preload"
        as="image"
        href="/images/mobile/pillar-bare.webp"
        media="(max-width: 820px)"
      />
      <Hero />
      <Link
        prefetch={false}
        href="/"
        style={{
          position: "fixed",
          bottom: 16,
          left: 16,
          zIndex: 9999,
          background: "#15130eed",
          color: "#fff",
          fontSize: 13,
          borderRadius: 40,
          padding: "9px 16px",
        }}
      >
        ← Back to the studio
      </Link>
      <main id="main" className="has-back">
        <Footer />
      </main>
    </>
  );
}
