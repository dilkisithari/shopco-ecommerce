"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useStore } from "./providers";
import { Stars } from "./ui";
import { api, ApiError } from "@/lib/client";
import { date } from "@/lib/format";
import type { Review } from "@/lib/types";

export function Reviews({ slug, reviews }: { slug: string; reviews: Review[] }) {
  const { session, signOut } = useStore();
  const router = useRouter();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      await api(`/products/${slug}/reviews`, { body: { rating, comment }, token: session?.token });
      setComment("");
      setMessage("Thanks, your review has been posted.");
      router.refresh();
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) signOut();
      setMessage((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mt-16">
      <h2 className="border-b border-black/10 pb-4 text-2xl font-bold">All Reviews <span className="text-base font-normal text-black/60">({reviews.length})</span></h2>
      <div className="mt-6 grid gap-5 md:grid-cols-2">
        {reviews.map((r) => (
          <article key={r.id} className="card">
            <Stars rating={r.rating} label={false} />
            <h3 className="mt-3 font-bold">{r.author}</h3>
            <p className="mt-2 text-black/60">“{r.comment}”</p>
            <p className="mt-4 text-sm text-black/50">Posted on {date(r.createdAt)}</p>
          </article>
        ))}
      </div>
      {session ? (
        <form onSubmit={submit} className="card mt-6 space-y-4">
          <h3 className="text-lg font-bold">Write a Review</h3>
          <label className="block text-sm">Rating
            <select value={rating} onChange={(e) => setRating(Number(e.target.value))} className="field mt-1">
              {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} {n === 1 ? "star" : "stars"}</option>)}
            </select>
          </label>
          <textarea required maxLength={1000} rows={3} value={comment} onChange={(e) => setComment(e.target.value)} className="field !rounded-2xl" placeholder="What did you think?" aria-label="Review" />
          <button className="btn" disabled={busy || !comment.trim()}>Post review</button>
        </form>
      ) : (
        <p className="mt-6 text-sm"><Link href={`/login?next=/product/${slug}`} className="font-bold underline">Sign in</Link> to write a review.</p>
      )}
      <p role="status" className="mt-3 text-sm">{message}</p>
    </section>
  );
}
