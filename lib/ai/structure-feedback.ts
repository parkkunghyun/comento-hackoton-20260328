export type StructuredFeedback = {
  missed_points: string[];
  strengths: string[];
  improvement_directions: string[];
};

function normalizeStructuredFeedback(parsed: unknown): StructuredFeedback {
  const o =
    parsed && typeof parsed === "object"
      ? (parsed as Record<string, unknown>)
      : {};
  const strings = (v: unknown): string[] =>
    Array.isArray(v)
      ? v
          .filter((x): x is string => typeof x === "string" && x.trim().length > 0)
          .map((s) => s.trim())
      : [];
  return {
    missed_points: strings(o.missed_points),
    strengths: strings(o.strengths),
    improvement_directions: strings(o.improvement_directions),
  };
}

/**
 * 멘토 피드백 전문 → 3섹션 JSON (OpenAI Chat Completions, JSON 모드).
 */
export async function structureFeedbackWithOpenAI(
  rawContent: string,
): Promise<{ ok: true; data: StructuredFeedback } | { ok: false; error: string }> {
  const key = process.env.OPENAI_API_KEY?.trim();
  if (!key) {
    return { ok: false, error: "OPENAI_API_KEY가 설정되지 않았습니다." };
  }

  const model = process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini";

  const system = `당신은 멘토 피드백을 구조화·가공하는 도우미입니다.
반드시 JSON 한 개만 출력하세요. 다른 텍스트는 금지입니다.
키 이름은 정확히 다음이어야 합니다: "missed_points", "strengths", "improvement_directions".
각 값은 한국어 문자열의 배열입니다. 불릿 기호나 번호는 문자열 안에 넣지 마세요.

작성 밀도:
- 각 섹션마다 원문에 근거가 있으면 보통 3~6개 항목을 목표로 풍부하게 정리하세요. 근거가 적으면 그만큼만 씁니다.
- 한 항목이 한 줄로 끊기지 않게, 맥락·이유·구체적 관찰을 덧붙여 1~3문장 분량으로 서술하세요.
- 원문에 없는 사실·평가는 만들지 마세요. 다만 원문에 암시만 되어 있어도 피드백과 직접 연결되면 짧게 풀어 써도 됩니다.
- 해당 섹션에 맞는 내용이 전혀 없으면 빈 배열 []을 사용하세요.`;

  const user = `아래 멘토 피드백을 읽고 3개 섹션으로 나누어 JSON으로 답하세요.

- missed_points: 지원자가 놓친 포인트, 보완이 필요한 부분
- strengths: 잘한 점, 긍정적 피드백
- improvement_directions: 앞으로의 개선 방향, 구체적 제안

--- 피드백 시작 ---
${rawContent.slice(0, 28000)}
--- 피드백 끝 ---`;

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      response_format: { type: "json_object" },
      temperature: 0.25,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    }),
  });

  if (!res.ok) {
    const t = await res.text();
    return {
      ok: false,
      error: `OpenAI 요청 실패 (${res.status}). ${t.slice(0, 240)}`,
    };
  }

  const json: unknown = await res.json();
  const text =
    json &&
    typeof json === "object" &&
    "choices" in json &&
    Array.isArray((json as { choices: unknown }).choices) &&
    (json as { choices: { message?: { content?: unknown } }[] }).choices[0]
      ?.message?.content;

  if (typeof text !== "string") {
    return { ok: false, error: "OpenAI 응답 형식이 올바르지 않습니다." };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { ok: false, error: "OpenAI가 반환한 JSON을 파싱하지 못했습니다." };
  }

  const data = normalizeStructuredFeedback(parsed);
  return { ok: true, data };
}
