import Link from "next/link";
import { LandingEffects } from "@/components/landing-effects";
import "./landing.css";

const CDN = "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/";
const HERO_VIDEO = `${CDN}hf_20261021_093331_5998f443-1b9c-4b62-820c-8219c73c72c4.mp4`;
const HERO_POSTER = `${CDN}hf_20261021_093215_b7826239-e451-4e15-b42b-d6bcf9497a32.png`;
const CLOUD_A = `${CDN}hf_20261021_093216_44218665-b15e-4566-a2d4-2676ab03609d.png`;
const CLOUD_B = `${CDN}hf_20261021_093215_0f37c0c3-f82c-485b-87dd-5a35b75a8782.png`;
const TREE = `${CDN}hf_20261021_093215_95f11900-c4a0-49ad-bb2d-bb927dd594ee.png`;
const NIGHT = `${CDN}hf_20261021_093217_cc690198-ad8c-4127-8734-8485bd878351.png`;

const CARDS = [
  { label: "Time Saved", to: 40, dec: 0, suf: "%" },
  { label: "Tasks Cleared", to: 300, dec: 0, suf: "+" },
  { label: "Budget Clarity", to: 99.2, dec: 1, suf: "%" },
  { label: "Follow Through", to: 99.2, dec: 1, suf: "%" },
];

const STEPS = [
  {
    title: "Task comes in",
    text: "Write down what needs doing. One line is enough. LifeBalance keeps it with the rest of your day.",
    cloud: CLOUD_B,
  },
  {
    title: "Money logged",
    text: "Add income, an expense, or savings. Amounts stay in XOF and display in the currency you prefer.",
    cloud: CLOUD_A,
  },
  {
    title: "Progress shows",
    text: "Watch the task progress and your balance update together, so you can see where the day went.",
    cloud: CLOUD_B,
  },
];

const LOGOS = [
  { name: "tasks", mark: <path d="m4 11 4 4 8-8" /> },
  { name: "budget", mark: <><rect x="3" y="6" width="16" height="12" rx="2" /><path d="M13 12h4" /></> },
  { name: "savings", mark: <><circle cx="11" cy="11" r="6" /><path d="M11 8v6M8 11h6" /></> },
  { name: "currency", mark: <><circle cx="11" cy="11" r="7" /><path d="M8 9h6M8 13h6" /></> },
  { name: "theme", mark: <><circle cx="11" cy="11" r="5" /><path d="M11 4v2M11 16v2M4 11h2M16 11h2" /></> },
];

export const metadata = {
  title: "LifeBalance — Plan your day, track your money",
  description: "Bring your daily tasks and your budget into one calm place.",
};

export default function Home() {
  return (
    <div className="landing-root intro" id="landingRoot">
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Inter+Tight:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&display=swap"
      />

      <div className="backdrop" />
      <div id="app">
        <section className="hero" id="hero">
          <nav className="nav">
            <Link href="#hero" className="brand" aria-label="LifeBalance home">
              <svg viewBox="0 0 30 22" width="30" height="22" aria-hidden="true">
                <circle cx="4" cy="17" r="3.6" fill="currentColor" />
                <path d="M10.5 18.5 16.8 5.2 25.5 18.5" fill="none" stroke="currentColor" strokeWidth="5.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>lifebalance</span>
            </Link>
            <Link href="/auth/sign-up" className="btn-landing">Start for $0</Link>
          </nav>

          <div className="cloud cloud-l" data-par="-60">
            <img className="drift-a" src={CLOUD_A} alt="" />
          </div>
          <div className="cloud cloud-r" data-par="-90">
            <img className="drift-b" src={CLOUD_B} alt="" />
          </div>

          <h1 className="split" id="heroTitle">
            Plan your day, and<br />know your <em>money.</em>
          </h1>

          <div className="hero-media">
            <video
              id="heroVideo"
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              poster={HERO_POSTER}
              src={HERO_VIDEO}
              aria-label="Cherry blossom valley in bloom"
            />
          </div>
          <div id="heroGlass" />
        </section>

        <section className="stats" id="stats">
          <div className="sq-field" data-count="22" />
          <div className="tree-wrap">
            <img className="tree" id="tree" src={TREE} alt="Cherry blossom tree" />
          </div>
          <div className="stats-inner">
            <span className="pill reveal">Built for real life</span>
            <h2 className="h2 split">
              Every day, a little<br />more under control.
            </h2>
            <div className="cards">
              {CARDS.map((card) => (
                <div
                  className="card-ticket"
                  key={card.label}
                  data-to={card.to}
                  data-dec={card.dec}
                  data-suf={card.suf}
                >
                  <small>{card.label}</small>
                  <b>0{card.suf}</b>
                </div>
              ))}
            </div>
            <div className="cards-shadow" />
            <div className="logos-wrap">
              <div className="band" id="band" />
              <div className="logos">
                {LOGOS.map((logo) => (
                  <span className="logo-item" key={logo.name}>
                    <svg viewBox="0 0 22 22" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      {logo.mark}
                    </svg>
                    {logo.name}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="loop" id="loop">
          <div className="loop-cloud" data-par="-50">
            <img className="drift-a" src={CLOUD_A} alt="" />
            <span className="glass" style={{ left: "6%", top: "30%", width: "15%", aspectRatio: 1 }} />
            <span className="glass" style={{ left: "23%", top: "58%", width: "13%", aspectRatio: 1 }} />
            <span className="glass" style={{ left: "38%", top: "24%", width: "13%", aspectRatio: 1 }} />
          </div>
          <div className="loop-head">
            <span className="pill reveal">Simple by design</span>
            <h2 className="h2 split">
              Three steps, and<br />you are back on track.
            </h2>
          </div>
          <div className="track" id="track">
            {STEPS.map((step, index) => (
              <div className={`panel ${index === 0 ? "is-active" : ""}`} tabIndex={0} key={step.title} aria-label={`Step ${index + 1}: ${step.title}`}>
                <div className="panel-in">
                  <div className="num">{index + 1}</div>
                  <div className="step">
                    <img className="mini-cloud" src={step.cloud} alt="" />
                    <h3>{step.title}</h3>
                    <p>{step.text}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="cta" id="cta">
          <div className="sq-field" data-count="16" />
          <div className="cta-img">
            <img id="ctaImg" src={NIGHT} alt="Moonlit cherry blossom valley" />
          </div>
          <div id="petals" />
          <div id="ctaCard">
            <span className="pill">Get started</span>
            <h2 className="h2 split">A calmer day starts with one clear view.</h2>
            <p className="reveal">Create your free account and put tasks and money in one place.</p>
            <Link href="/auth/sign-up" className="btn-landing reveal">Start for $0</Link>
          </div>
        </section>

        <footer id="footer">
          <Link href="#hero" aria-label="LifeBalance">
            <svg className="f-logo" viewBox="0 0 80 80" aria-hidden="true">
              <circle id="fRing" cx="40" cy="40" r="37" fill="none" stroke="#111" strokeWidth="2.4" strokeDasharray="233" strokeDashoffset="233" transform="rotate(-90 40 40)" />
              <circle className="fdot" cx="22" cy="40" r="4.5" fill="#111" />
              <circle className="fdot" cx="40" cy="40" r="4.5" fill="#111" />
              <circle className="fdot" cx="58" cy="40" r="4.5" fill="#111" />
              <path id="fMark" d="M33 53 43 31 56 53" fill="none" stroke="#111" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="60" strokeDashoffset="60" />
            </svg>
          </Link>
          <nav className="f-links">
            <Link href="/dashboard">Dashboard</Link>
            <Link href="/tasks">Tasks</Link>
            <Link href="/budget">Budget</Link>
            <Link href="/settings">Settings</Link>
          </nav>
          <div className="f-social">
            <a href="https://github.com/utachicodes/Web-Dev-Projects" aria-label="GitHub">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
                <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.69c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.9 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02a9.6 9.6 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" />
              </svg>
            </a>
            <a href="mailto:hello@lifebalance.app" aria-label="Email">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <path d="m3 7 9 6 9-6" />
              </svg>
            </a>
          </div>
          <div className="f-copy">© 2026 LifeBalance. All rights reserved.</div>
        </footer>
      </div>
      <LandingEffects />
    </div>
  );
}
