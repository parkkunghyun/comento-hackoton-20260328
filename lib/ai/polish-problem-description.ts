/**
 * DB `description` 등 과제 문항을 읽기 좋은 형태로만 다듬습니다 (의미·요구 불변).
 */
export async function polishProblemDescriptionWithOpenAI(
  rawDescription: string,
): Promise<{ ok: true; polished: string } | { ok: false; error: string }> {
  const key = process.env.OPENAI_API_KEY?.trim();
  if (!key) {
    return { ok: false, error: "OPENAI_API_KEY가 설정되지 않았습니다." };
  }

  const model = process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini";

  const system = `당신은 과제·시험 문항을 편집하는 도우미입니다.
반드시 JSON 한 개만 출력하세요. 키는 정확히 "polished" 하나입니다.
값은 다듬은 본문 문자열(한국어)입니다.
규칙: 의미·요구사항·제약을 바꾸거나 추가하지 마세요. 새로운 과제 내용을 지어내지 마세요.
문장 나눔·줄바꿈·불릿(필요 시 • 만)으로 읽기 쉽게만 정리하세요.`;

  const user = `아래 과제 설명을 읽기 좋게만 다듬어 polished에 넣으세요.

---
${rawDescription.slice(0, 12000)}
---`;

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      response_format: { type: "json_object" },
      temperature: 0.2,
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

  const polished =
    parsed &&
    typeof parsed === "object" &&
    "polished" in parsed &&
    typeof (parsed as { polished: unknown }).polished === "string"
      ? (parsed as { polished: string }).polished.trim()
      : "";

  if (!polished) {
    return { ok: false, error: "다듬은 문항이 비어 있습니다." };
  }

  return { ok: true, polished };
}
