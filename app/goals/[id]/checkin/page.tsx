"use client";

import { use, useState } from "react";
import { useRouter } from "next/navigation";

export default function CheckInPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    progress_notes: "",
    feeling: "",
    adjustments: "",
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    const res = await fetch(`/api/goals/${id}/checkin`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    if (res.ok) {
      router.push(`/goals/${id}`);
    } else {
      alert("Something went wrong. Try again.");
      setLoading(false);
    }
  }

  return (
    <div className="max-w-xl mx-auto py-12 px-4">
      <a href={`/goals/${id}`} className="text-sm text-gray-400 hover:text-black mb-6 block">
        ← Back to goal
      </a>
      <h1 className="text-2xl font-bold mb-8">Add Check-in</h1>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <textarea
          placeholder="Progress notes — what did you do?"
          required
          className="border rounded-lg px-4 py-2"
          value={form.progress_notes}
          onChange={(e) => setForm({ ...form, progress_notes: e.target.value })}
        />
        <textarea
          placeholder="How are you feeling?"
          className="border rounded-lg px-4 py-2"
          value={form.feeling}
          onChange={(e) => setForm({ ...form, feeling: e.target.value })}
        />
        <textarea
          placeholder="Any adjustments needed?"
          className="border rounded-lg px-4 py-2"
          value={form.adjustments}
          onChange={(e) => setForm({ ...form, adjustments: e.target.value })}
        />
        <button
          type="submit"
          disabled={loading}
          className="bg-black text-white px-6 py-3 rounded-full hover:bg-gray-800 disabled:opacity-50"
        >
          {loading ? "Saving..." : "Save Check-in"}
        </button>
      </form>
    </div>
  );
}
