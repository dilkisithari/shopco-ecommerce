import { notFound } from "next/navigation";

const backend = process.env.BACKEND_URL ?? "http://localhost:8080";

/** Used by server components to read the catalogue directly from Spring Boot. */
export async function get<T>(path: string): Promise<T> {
  const response = await fetch(`${backend}/api${path}`, { cache: "no-store" });
  if (response.status === 404) notFound();
  if (!response.ok) throw new Error(`API request failed (${response.status})`);
  return response.json() as Promise<T>;
}
