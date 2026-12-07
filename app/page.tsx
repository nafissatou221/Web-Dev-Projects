import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col justify-center px-6 py-16">
      <div className="mb-10 flex items-center gap-3">
        <div className="grid size-10 place-items-center rounded-xl bg-primary text-lg font-bold text-white">
          L
        </div>
        <span className="text-lg font-semibold tracking-tight">LifeBalance</span>
      </div>

      <section className="max-w-2xl">
        <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-primary">
          Tasks and money, together
        </p>
        <h1 className="text-5xl font-bold leading-tight tracking-tight sm:text-6xl">
          Make managing your life easier.
        </h1>
        <p className="mt-6 max-w-xl text-lg text-muted">
          Plan your day, track what you earn and spend, and keep your personal
          guides in one private workspace. Your data belongs to you.
        </p>
        <div className="mt-9 flex flex-wrap gap-3">
          <Link href="/auth/sign-up" className="btn btn-primary">
            Create an account
          </Link>
          <Link href="/auth/sign-in" className="btn btn-secondary">
            Sign in
          </Link>
        </div>
      </section>

      <div className="mt-16 grid gap-4 sm:grid-cols-3">
        {[
          ["Dashboard", "See today's progress and your finances at a glance."],
          ["Tasks & budget", "Private, per-user records stored in Postgres."],
          ["Premium library", "Licensed guides with server-side access control."],
        ].map(([title, body]) => (
          <div key={title} className="card p-5">
            <h2 className="font-semibold">{title}</h2>
            <p className="mt-2 text-sm text-muted">{body}</p>
          </div>
        ))}
      </div>
    </main>
  );
}
