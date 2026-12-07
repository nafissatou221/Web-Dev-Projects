"use server";

import { redirect } from "next/navigation";
import { userProfiles } from "@/lib/db/schema";
import { withUser } from "@/lib/db/with-user";
import { auth } from "@/lib/auth/server";

export type SignUpState = { error: string } | null;

export async function signUpWithEmail(
  _prev: SignUpState,
  formData: FormData,
): Promise<SignUpState> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!name || !email || !password) {
    return { error: "Name, email and password are required." };
  }
  if (password.length < 8) {
    return { error: "Password must be at least 8 characters." };
  }

  const { data, error } = await auth.signUp.email({ name, email, password });
  if (error) return { error: error.message || "Could not create account." };

  const userId = data?.user?.id;
  if (!userId) return { error: "Account created but profile setup failed." };

  // RLS allows a user to create their own profile row.
  await withUser(userId, async (tx) => {
    await tx
      .insert(userProfiles)
      .values({ userId })
      .onConflictDoNothing();
  });

  redirect("/dashboard");
}
