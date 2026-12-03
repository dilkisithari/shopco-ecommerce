import { AuthForm } from "@/components/AuthForm";

export const metadata = { title: "Sign in" };

export default async function Login({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  const { next } = await searchParams;
  // Only same-site paths are accepted, which prevents open redirects.
  const safe = typeof next === "string" && /^\/(?![\/\\])[\w\-/]*$/.test(next) ? next : "/";
  return <div className="wrap border-t border-black/10"><AuthForm next={safe} /></div>;
}
