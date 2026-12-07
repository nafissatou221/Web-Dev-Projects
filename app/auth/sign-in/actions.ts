"use server";

import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/server";
import { DEMO_ACCOUNTS, type DemoKind } from "@/lib/demo";

export type SignInState = { error: string } | null;

export async function signInWithEmail(
  _prev: SignInState,
  formData: FormData,
): Promise<SignInState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "Email and password are required." };

  const { error } = await auth.signIn.email({ email, password });
  if (error) return { error: error.message || "Could not sign in." };

  redirect("/dashboard");
}

export async function signInDemo(kind: DemoKind) {
  const account = DEMO_ACCOUNTS[kind];
  const { error } = await auth.signIn.email({
    email: account.email,
    password: account.password,
  });
  if (error) redirect("/auth/sign-in?error=demo");
  redirect("/dashboard");
}
