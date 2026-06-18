import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabase";
import { calculateStreak } from "@/lib/streak";

export default async function GoalPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/");
  }

  const { id } = await params;

  const { data: goal } = await supabaseAdmin
    .from("goals")
    .select("*")
    .eq("id", id)
    .eq("user_id", session!.user.id)
    .single();

  if (!goal) {
    redirect("/dashboard");
  }

  const { data: checkIns } = await supabaseAdmin
    .from("check_ins")
    .select("*")
    .eq("goal_id", id)
    .order("created_at", { ascending: false });

  const streak = calculateStreak(checkIns || [], goal.frequency);

  return (
    <div className="max-w-2xl mx-auto py-12 px-4">
      <a href="/dashboard" className="text-sm text-gray-400 hover:text-black mb-6 block">
        ← Back to dashboard
      </a>
      <h1 className="text-2xl font-bold mb-2">{goal.title}</h1>
      <p className="text-gray-500 mb-1">{goal.details}</p>
      <p className="text-gray-400 text-sm mb-2">
        Target: {goal.target_date} · {goal.frequency}
      </p>
      <p className="text-sm font-semibold mb-8">
        🔥 {streak} day{streak !== 1 ? "s" : ""} streak
      </p>
      <a
        href={`/goals/${goal.id}/checkin`}
        className="bg-black text-white px-6 py-3 rounded-full hover:bg-gray-800 inline-block mb-12"
      >
        + Add Check-in
      </a>

      <h2 className="text-xl font-bold mb-4">Check-in History</h2>
      {checkIns && checkIns.length > 0 ? (
        <div className="flex flex-col gap-4">
          {checkIns.map((c) => (
            <div key={c.id} className="border rounded-xl p-4">
              <p className="text-xs text-gray-400 mb-2">{new Date(c.created_at).toLocaleDateString()}</p>
              <p className="text-sm mb-1"><span className="font-semibold">Progress:</span> {c.progress_notes}</p>
              {c.feeling && <p className="text-sm mb-1"><span className="font-semibold">Feeling:</span> {c.feeling}</p>}
              {c.adjustments && <p className="text-sm"><span className="font-semibold">Adjustments:</span> {c.adjustments}</p>}
              {c.ai_response && <p className="text-sm mt-2 text-blue-600 italic"><span className="font-semibold not-italic text-black">AI:</span> {c.ai_response}</p>}
            </div>
          ))}
        </div>
      ) : (
        <p className="text-gray-400">No check-ins yet.</p>
      )}
    </div>
  );
}
