import Link from "next/link";
import "./landing.css";

export const metadata = {
  title: "LifeBalance — Plan your day, track your money",
  description: "Bring your daily tasks and your budget into one calm place.",
};

const FEATURES = [
  { title: "Tasks", text: "Write down what needs doing and watch your progress." },
  { title: "Budget", text: "Log income, expenses and savings in one list." },
  { title: "Balance", text: "See what is left at a glance, in the currency you choose." },
];

export default function Home() {
  return (
    <div className="lp">
      <nav className="lp-nav">
        <span className="lp-brand">LifeBalance</span>
        <div className="lp-actions">
          <Link href="/auth/sign-in" className="lp-btn">Sign in</Link>
          <Link href="/auth/sign-up" className="lp-btn lp-btn-primary">Create account</Link>
        </div>
      </nav>

      <main className="lp-hero">
        <h1>
          Plan your day, and<br />know your money.
        </h1>
        <p className="lp-tagline">Tasks and budget in one calm place.</p>
        <div className="lp-cards">
          {FEATURES.map((f) => (
            <section className="lp-card" key={f.title}>
              <h2>{f.title}</h2>
              <p>{f.text}</p>
            </section>
          ))}
        </div>
      </main>
    </div>
  );
}
