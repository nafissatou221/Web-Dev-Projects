import { eq } from "drizzle-orm";
import { connection } from "next/server";
import { userProfiles, type Role } from "../db/schema";
import { withUser } from "../db/with-user";
import { forbidden, unauthorized } from "../http";
import { auth } from "./server";

export type Identity = {
  user: { id: string; name?: string | null; email?: string | null };
  role: Role;
  profile: typeof userProfiles.$inferSelect;
};

/** Resolves the current session and its app-level profile. */
export async function getIdentity(): Promise<Identity | null> {
  await connection();
  const { data: session } = await auth.getSession();
  if (!session?.user) return null;

  const profile = await withUser(session.user.id, async (tx) => {
    const [existing] = await tx
      .select()
      .from(userProfiles)
      .where(eq(userProfiles.userId, session.user.id))
      .limit(1);
    if (existing) return existing;

    // Covers sign-ups that bypass our server action (OAuth, direct API calls).
    const [created] = await tx
      .insert(userProfiles)
      .values({ userId: session.user.id })
      .onConflictDoNothing()
      .returning();
    if (created) return created;

    const [row] = await tx
      .select()
      .from(userProfiles)
      .where(eq(userProfiles.userId, session.user.id))
      .limit(1);
    return row;
  });

  if (!profile) return null;

  return {
    user: {
      id: session.user.id,
      name: session.user.name,
      email: session.user.email,
    },
    role: profile.role,
    profile,
  };
}

export async function requireUser(): Promise<Identity> {
  const identity = await getIdentity();
  if (!identity) throw unauthorized();
  return identity;
}

export async function requireAdmin(): Promise<Identity> {
  const identity = await requireUser();
  if (identity.role !== "admin") throw forbidden();
  return identity;
}
