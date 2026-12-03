"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useStore } from "./providers";
import { api } from "@/lib/client";
import type { User } from "@/lib/types";

export function AuthForm({ next }: { next: string }) {
  const { signIn } = useStore();
  const router = useRouter();
  const [register, setRegister] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    const body = Object.fromEntries(new FormData(event.currentTarget));
    try {
      signIn(await api<{ token: string; user: User }>(register ? "/auth/register" : "/auth/login", { body }));
      router.push(next);
    } catch (e) {
      setMessage((e as Error).message);
      setBusy(false);
    }
  }

  return (
    <div className="card mx-auto mt-8 max-w-md">
      <h1 className="display mb-6 text-3xl">{register ? "Create account" : "Sign in"}</h1>
      <form onSubmit={submit} className="space-y-4">
        {register && <input name="name" required maxLength={100} autoComplete="name" placeholder="Full name" aria-label="Full name" className="field" />}
        <input name="email" type="email" required maxLength={190} autoComplete="email" placeholder="Email" aria-label="Email" className="field" />
        <input name="password" type="password" required minLength={register ? 8 : 1} maxLength={72} autoComplete={register ? "new-password" : "current-password"}
          placeholder={register ? "Password (8+ characters)" : "Password"} aria-label="Password" className="field" />
        {message && <p role="alert" className="text-sm text-sale">{message}</p>}
        <button className="btn w-full" disabled={busy}>{register ? "Create account" : "Sign in"}</button>
      </form>
      <button onClick={() => { setRegister(!register); setMessage(""); }} className="mt-4 w-full cursor-pointer text-sm underline">
        {register ? "I already have an account" : "New here? Create an account"}
      </button>
    </div>
  );
}
