import Link from "next/link";
import "./landing.css";

const CDN = "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/";
const HERO_VIDEO = `${CDN}hf_20261021_093331_5998f443-1b9c-4b62-820c-8219c73c72c4.mp4`;
const HERO_POSTER = `${CDN}hf_20261021_093215_b7826239-e451-4e15-b42b-d6bcf9497a32.png`;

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
        href="https://fonts.googleapis.com/css2?family=Inter+Tight:ital,wght@0,400;0,500;0,600;0,700;1,400&display=swap"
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
        <div className="hero-cta">
          <Link href="/auth/sign-up" className="btn-landing btn-primary">Get started</Link>
          <Link href="/auth/sign-in" className="btn-landing btn-ghost">Sign in</Link>
        </div>
      </main>
    </div>
  );
}
