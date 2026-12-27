import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { mayUseAI } from "@/lib/desk/access";
import { aiPass, combine, readWithAI, translate } from "@/lib/desk/ai";
import { newStudent } from "@/lib/desk/engine";
import { withDetails } from "@/lib/desk/institute";
import type { Student } from "@/lib/desk/types";
import { understand } from "@/lib/desk/understand";

const Body = z.discriminatedUnion("do", [
  z.object({
    do: z.literal("read"),
    text: z.string().trim().min(1).max(600),
    asked: z.enum(["course", "slot", "join", "details", "goal", "why-no", "trial", "class", "how-was-it", "next"]).optional(),
    stage: z.enum(["asking", "joining", "enrolled", "finished", "quiet", "no", "stopped"]),
    last: z.string().max(1000),
    name: z.string().max(100),
    courses: z.array(z.object({ name: z.string().max(80), fee: z.number() })).max(3),
  }),
  z.object({ do: z.literal("translate"), text: z.string().trim().min(1).max(1200), language: z.string().regex(/^[\p{L} -]{2,30}$/u) }),
]);

/** Works out what a student's message means, or translates a finished answer. When the AI isn't available the word rules answer instead, so this never leaves a student waiting. */
export async function POST(request: NextRequest) {
  const body = Body.safeParse(await request.json().catch(() => null));
  if (!body.success) return NextResponse.json({ error: "Bad request" }, { status: 400 });
  const apiKey = aiPass(request.headers);
  const ai = Boolean(apiKey) && (await mayUseAI(request, request.headers.get("x-demo-key")));

  if (body.data.do === "translate") {
    if (!ai || !apiKey) return NextResponse.json({ text: null });
    try { return NextResponse.json({ text: (await translate(apiKey, body.data.text, body.data.language)) ?? null }); }
    catch (error) { console.error("[DESK] Translate failed:", error instanceof Error ? error.message : error); return NextResponse.json({ text: null }); }
  }

  const { text, asked, stage, last, name, courses } = body.data;
  const institute = withDetails(name, courses);
  const student: Student = { ...newStudent("you", 0), asked, stage };
  const rules = understand(text, institute, student);
  if (!ai || !apiKey) return NextResponse.json({ meaning: rules, by: "rules" });
  try { return NextResponse.json({ meaning: combine(rules, await readWithAI(apiKey, text, institute, student, last)), by: "ai" }); }
  catch (error) { console.error("[DESK] Read failed:", error instanceof Error ? error.message : error); return NextResponse.json({ meaning: rules, by: "rules" }); }
}
