import { polishProblemDescriptionWithOpenAI } from "@/lib/ai/polish-problem-description";
import { NextResponse } from "next/server";

export const maxDuration = 60;

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "JSON 본문이 올바르지 않습니다." }, { status: 400 });
  }

  const description =
    body &&
    typeof body === "object" &&
    "description" in body &&
    typeof (body as { description: unknown }).description === "string"
      ? (body as { description: string }).description.trim()
      : "";

  if (!description) {
    return NextResponse.json(
      { error: "description 필드(과제 문항 원문)가 필요합니다." },
      { status: 400 },
    );
  }

  const result = await polishProblemDescriptionWithOpenAI(description);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 502 });
  }

  return NextResponse.json({ polished: result.polished });
}
