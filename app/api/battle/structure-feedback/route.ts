import { structureFeedbackWithOpenAI } from "@/lib/ai/structure-feedback";
import { NextResponse } from "next/server";

export const maxDuration = 60;

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "JSON 본문이 올바르지 않습니다." }, { status: 400 });
  }

  const content =
    body &&
    typeof body === "object" &&
    "content" in body &&
    typeof (body as { content: unknown }).content === "string"
      ? (body as { content: string }).content.trim()
      : "";

  if (!content) {
    return NextResponse.json(
      { error: "content 필드(멘토 피드백 본문)가 필요합니다." },
      { status: 400 },
    );
  }

  const result = await structureFeedbackWithOpenAI(content);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 502 });
  }

  return NextResponse.json(result.data);
}
