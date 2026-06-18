import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { createClient } from "@supabase/supabase-js";

export default async function Dashboard() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/");
  }

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  const { data: goals } = await supabase
    .from("goals")
    .select("*")
    .eq("user_id", session.user.id)
    .order("created_at", { ascending: false });

  return (
    <div className="max-w-2xl mx-auto py-12 px-4">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold">My Goals</h1>
        <a href="/goals/new" className="bg-black text-white px-4 py-2 rounded-full text-sm hover:bg-gray-800">
          + New Goal
        </a>
      </div>
      {goals && goals.length > 0 ? (
        <div className="flex flex-col gap-4">
          {goals.map((goal) => (
            <a key={goal.id} href={`/goals/${goal.id}`} className="border rounded-xl p-4 hover:bg-gray-50">
              <h2 className="font-semibold text-lg">{goal.title}</h2>
              <p className="text-gray-500 text-sm">{goal.details}</p>
              <p className="text-gray-400 text-xs mt-2">Target: {goal.target_date} · {goal.frequency}</p>
            </a>
          ))}
        </div>
      ) : (
        <p className="text-gray-400">No goals yet. Create your first one.</p>
      )}
    </div>
  );
}