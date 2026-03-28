import { createSupabaseServerClient, isSupabaseConfigured } from "./server";

/** 같은 과제(assignment_id 또는 assignment_key 그룹)에 달린 멘토 피드백 1건 */
export type BattleFeedbackVariant = {
  id: string | number | null;
  content: string;
};

/** 산업 내 과제 1개. 문제 문구는 DB `description`, 제목은 `title`(또는 키 fallback) */
export type BattleAssignmentGroup = {
  /** DB assignment_id (없으면 null — assignment_key 전용 그룹) */
  assignment_id: string | number | null;
  /** DB assignment_key (표시·구분용) */
  assignment_key: string | null;
  /** 카드 상단 제목 */
  displayTitle: string;
  /** 과제 문항(문제) — `description` 컬럼 우선 */
  displayDescription: string;
  variants: BattleFeedbackVariant[];
};

export type BattleScenarioBundle = {
  industryQuery: string;
  industry: string | null;
  mid_category: string | null;
  /** 같은 산업 내 과제 목록 — assignment_id 오름차순 우선, 없으면 assignment_key 정렬 */
  assignments: BattleAssignmentGroup[];
};

const SELECT_FIELDS =
  "id, mid_category, title, description, content, industry, assignment_key, assignment_id";

/**
 * `assignment_key` 값을 `||` 기준으로 제목·설명으로 나눕니다 (레거시 폴백).
 * `||`가 없으면 전체를 제목으로 씁니다.
 */
export function parseAssignmentKeyToTitleDescription(
  assignmentKey: string | null | undefined,
): { title: string; description: string } {
  const s = assignmentKey?.trim() ?? "";
  if (!s) return { title: "", description: "" };
  const idx = s.indexOf("||");
  if (idx === -1) return { title: s, description: "" };
  return {
    title: s.slice(0, idx).trim(),
    description: s.slice(idx + 2).trim(),
  };
}

type MappedRow = {
  id: string | number | null;
  content: string;
  assignment_key: string | null;
  /** 그룹 키용 정규화 문자열; 없으면 null */
  assignment_id_norm: string | null;
  /** UI·타입 보존용 원본 */
  assignment_id_raw: string | number | null;
  title: string | null;
  description: string | null;
};

function normalizeAssignmentIdNorm(raw: unknown): string | null {
  if (raw == null) return null;
  if (typeof raw === "number" && Number.isFinite(raw)) {
    return String(raw);
  }
  const s = String(raw).trim();
  return s.length ? s : null;
}

function assignmentIdRaw(raw: unknown): string | number | null {
  if (raw == null) return null;
  if (typeof raw === "number" && Number.isFinite(raw)) return raw;
  const s = String(raw).trim();
  return s.length ? s : null;
}

function mapRowPartial(row: Record<string, unknown>): MappedRow | null {
  const content =
    row.content != null && String(row.content).trim()
      ? String(row.content).trim()
      : null;
  if (!content) return null;

  const idNorm = normalizeAssignmentIdNorm(row.assignment_id);

  return {
    id: (row.id as string | number | null) ?? null,
    content,
    assignment_key:
      row.assignment_key != null
        ? String(row.assignment_key).trim() || null
        : null,
    assignment_id_norm: idNorm,
    assignment_id_raw: idNorm != null ? assignmentIdRaw(row.assignment_id) : null,
    title: row.title != null ? String(row.title).trim() || null : null,
    description:
      row.description != null ? String(row.description).trim() || null : null,
  };
}

function dedupeVariantsByContent(
  variants: BattleFeedbackVariant[],
): BattleFeedbackVariant[] {
  const seen = new Set<string>();
  const out: BattleFeedbackVariant[] = [];
  for (const v of variants) {
    const k = v.content.trim();
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(v);
  }
  return out;
}

function groupKeyFromRow(row: MappedRow, fallbackIndex: number): string {
  if (row.assignment_key) return row.assignment_key;
  return `__no_key__:${fallbackIndex}`;
}

function firstNonEmpty(
  rows: MappedRow[],
  pick: (r: MappedRow) => string | null | undefined,
): string {
  for (const r of rows) {
    const v = pick(r);
    if (v != null && String(v).trim()) return String(v).trim();
  }
  return "";
}

function buildAssignmentGroup(
  rows: MappedRow[],
  mode: "by_assignment_id" | "by_key",
  keyForLegacy: string,
): BattleAssignmentGroup | null {
  if (!rows.length) return null;

  const variants = dedupeVariantsByContent(
    rows.map((r) => ({ id: r.id, content: r.content })),
  );
  if (!variants.length) return null;

  const titleDb = firstNonEmpty(rows, (r) => r.title);
  const problemDb = firstNonEmpty(rows, (r) => r.description);
  const keyFromRow = firstNonEmpty(rows, (r) => r.assignment_key);

  const syntheticKey =
    mode === "by_key" && !keyForLegacy.startsWith("__no_key__:")
      ? keyForLegacy
      : null;
  const fromKey = parseAssignmentKeyToTitleDescription(syntheticKey);

  const assignment_id: string | number | null =
    mode === "by_assignment_id" ? rows[0]!.assignment_id_raw : null;

  const assignment_key: string | null =
    keyFromRow ||
    (mode === "by_key" && syntheticKey ? syntheticKey : null);

  const displayTitle =
    titleDb ||
    fromKey.title ||
    assignment_key ||
    (assignment_id != null ? `과제 ${assignment_id}` : "과제");

  const displayDescription = problemDb || fromKey.description || "";

  return {
    assignment_id,
    assignment_key,
    displayTitle,
    displayDescription,
    variants,
  };
}

function compareIdKeys(a: string, b: string): number {
  return a.localeCompare(b, "ko", { numeric: true, sensitivity: "base" });
}

/**
 * 같은 산업(`industry` 또는 `mid_category`)의 행을 가져온 뒤
 * - `assignment_id`가 있으면 id별로 묶고 id 오름차순 정렬
 * - 없으면 `assignment_key`별로 묶고 키 오름차순 정렬
 * 문제 문구: `description`, 피드백: 같은 id(또는 키)를 가진 행들의 `content`
 */
export async function fetchBattleScenarioBundle(
  industryQuery: string,
): Promise<{ data: BattleScenarioBundle | null; error: string | null }> {
  if (!isSupabaseConfigured()) {
    return {
      data: null,
      error:
        "Supabase 환경 변수가 없습니다. NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY 를 설정하세요.",
    };
  }

  const supabase = createSupabaseServerClient();
  const trimmed = industryQuery.trim();
  if (!trimmed) {
    return { data: null, error: null };
  }

  const base = () =>
    supabase
      .from("feedback_data")
      .select(SELECT_FIELDS)
      .not("content", "is", null);

  let { data: rows, error: listErr } = await base().eq("industry", trimmed);

  if (listErr) {
    return { data: null, error: listErr.message };
  }

  if (!rows?.length) {
    const second = await base().eq("mid_category", trimmed);
    if (second.error) {
      return { data: null, error: second.error.message };
    }
    rows = second.data;
  }

  if (!rows?.length) {
    return { data: null, error: null };
  }

  const mapped = (rows as Record<string, unknown>[])
    .map(mapRowPartial)
    .filter((v): v is MappedRow => v != null);

  if (!mapped.length) {
    return { data: null, error: null };
  }

  const byAssignmentId = new Map<string, MappedRow[]>();
  const byKeyOnly = new Map<string, MappedRow[]>();

  mapped.forEach((row, i) => {
    if (row.assignment_id_norm) {
      const k = row.assignment_id_norm;
      const list = byAssignmentId.get(k) ?? [];
      list.push(row);
      byAssignmentId.set(k, list);
    } else {
      const k = groupKeyFromRow(row, i);
      const list = byKeyOnly.get(k) ?? [];
      list.push(row);
      byKeyOnly.set(k, list);
    }
  });

  const idSortedKeys = [...byAssignmentId.keys()].sort(compareIdKeys);
  const keySortedKeys = [...byKeyOnly.keys()].sort(compareIdKeys);

  const assignments: BattleAssignmentGroup[] = [];

  for (const idKey of idSortedKeys) {
    const groupRows = byAssignmentId.get(idKey)!;
    const g = buildAssignmentGroup(groupRows, "by_assignment_id", idKey);
    if (g) assignments.push(g);
  }

  for (const k of keySortedKeys) {
    const groupRows = byKeyOnly.get(k)!;
    const g = buildAssignmentGroup(groupRows, "by_key", k);
    if (g) assignments.push(g);
  }

  const first = mapped[0]!;
  const industry =
    (rows[0] as { industry?: unknown }).industry != null
      ? String((rows[0] as { industry: unknown }).industry).trim() || null
      : null;
  const mid_category =
    (rows[0] as { mid_category?: unknown }).mid_category != null
      ? String((rows[0] as { mid_category: unknown }).mid_category).trim() ||
        null
      : null;

  return {
    data: {
      industryQuery: trimmed,
      industry,
      mid_category,
      assignments,
    },
    error: null,
  };
}
