export class ApiError extends Error {
  constructor(message: string, readonly status: number) { super(message); }
}

/** Browser-side requests. Errors surface the problem-detail message from the API. */
export async function api<T>(path: string, options: { method?: string; body?: unknown; token?: string | null } = {}): Promise<T> {
  const response = await fetch(`/api${path}`, {
    method: options.method ?? (options.body ? "POST" : "GET"),
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  if (!response.ok) {
    const problem = await response.json().catch(() => null);
    const fallback = response.status === 401 ? "Your session has expired. Please sign in again." : "Something went wrong. Please try again.";
    throw new ApiError(problem?.detail ?? fallback, response.status);
  }
  return response.json() as Promise<T>;
}
