import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function Home() {
  const session = await getServerSession(authOptions);

  if (session) {
    redirect("/dashboard");
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-white">
      <h1 className="text-3xl font-bold mb-4">Goals & Accountability</h1>
      <p className="text-gray-500 mb-8">Track your goals. Stay accountable.</p>
      <a
        href="/api/auth/signin"
        className="bg-black text-white px-6 py-3 rounded-full hover:bg-gray-800"
      >
        Sign in with Google
      </a>
    </div>
  );
}