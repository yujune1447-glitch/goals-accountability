import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase";
import { NextResponse } from "next/server";
import Groq from "groq-sdk";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const { progress_notes, feeling, adjustments } = await req.json();

  const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

  let ai_response = "";

  try {
    const completion = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [
        {
          role: "system",
          content:
            "You are an encouraging accountability coach. Keep responses to 2-3 sentences. Be warm, specific, and motivating.",
        },
        {
          role: "user",
          content: `Here's my check-in:\nProgress: ${progress_notes}\nFeeling: ${feeling}\nAdjustments: ${adjustments}`,
        },
      ],
    });

    ai_response = completion.choices[0]?.message?.content || "";
  } catch (err) {
    console.error("Groq error:", err);
  }

  const { error } = await supabaseAdmin.from("check_ins").insert({
    user_id: session.user.id,
    goal_id: id,
    progress_notes,
    feeling,
    adjustments,
    ai_response,
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
