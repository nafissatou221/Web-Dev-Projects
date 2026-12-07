import Link from "next/link";
import "./landing.css";

import { HERO_POSTER, HERO_VIDEO, LANDING_FONT } from "@/lib/landing-assets";

export const metadata = {
  title: "LifeBalance — Plan your day, track your money",
  description: "Bring your daily tasks and your budget into one calm place.",
};

export default function Home() {
  return (
    <div className="landing-root">
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link
        rel="stylesheet"
        href={LANDING_FONT}
      />

      <video
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        poster={HERO_POSTER}
        src={HERO_VIDEO}
        aria-hidden="true"
      />

      <nav className="nav">
        <Link href="/" className="brand" aria-label="LifeBalance home">
          <span>lifebalance</span>
        </Link>
        <div className="nav-actions">
          <Link href="/auth/sign-in" className="btn-landing btn-ghost">Sign in</Link>
          <Link href="/auth/sign-up" className="btn-landing btn-primary">Create account</Link>
        </div>
      </nav>

      <main className="hero-copy">
        <h1>
          Plan your day, and<br />know your <em>money.</em>
        </h1>
        <p className="tagline">Tasks and budget in one calm place.</p>
      </main>
    </div>
  );
}
