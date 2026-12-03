"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="wrap py-24 text-center">
      <h1 className="display text-4xl">Something went wrong</h1>
      <p className="mt-3 text-black/60">Check that the API is running, then try again.</p>
      <button onClick={reset} className="btn mt-6">Retry</button>
    </div>
  );
}
