"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useStore } from "./providers";
import { api, ApiError } from "@/lib/client";

/** Loads a protected resource, sending signed-out visitors to the login page. */
export function useAuthed<T>(path: string, returnTo: string) {
  const { ready, session, signOut } = useStore();
  const router = useRouter();
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!ready) return;
    if (!session) {
      router.replace(`/login?next=${returnTo}`);
      return;
    }
    api<T>(path, { token: session.token }).then(setData).catch((e: Error) => {
      if (e instanceof ApiError && e.status === 401) signOut();
      else setError(e.message);
    });
  }, [ready, session, path, returnTo, router, signOut]);

  return { data, error };
}
