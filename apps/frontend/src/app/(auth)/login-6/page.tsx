import type { Metadata } from "next";
import { LoginPage } from "@/features/authentication/auth-6/components/login-page";

export const metadata: Metadata = {
  title: "Login 6 | WIT. Studio",
  description: "Sign in to the workspace with your work account.",
};

export default function Page() {
  return <LoginPage />;
}
