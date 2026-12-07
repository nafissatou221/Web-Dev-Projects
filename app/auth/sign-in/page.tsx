import { AuthForm } from "@/components/auth-form";
import { signInWithEmail } from "./actions";

export const metadata = { title: "Sign in — LifeBalance" };

export default function SignInPage() {
  return <AuthForm mode="sign-in" action={signInWithEmail} />;
}
