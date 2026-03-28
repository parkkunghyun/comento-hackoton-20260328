import { createSupabaseServerClient, isSupabaseConfigured } from "./server";

const PAGE_SIZE = 1000;

function normalizeIndustry(raw: unknown): string | null {
  if (raw == null) return null;
  const s = String(raw).trim();
  return s.length > 0 ? s : null;
}

/**
 * `feedback_data.industry` 값을 모아 중복 제거 후 정렬해 반환합니다.
 * 행이 많으면 1000건씩 페이지네이션합니다.
 */
export async function fetchDistinctIndustries(): Promise<{
  industries: string[];
  error: string | null;
  /** 읽어 온 총 행 수 (중복 행 포함, 테스트·디버그용) */
  scannedRows: number;
}> {
  if (!isSupabaseConfigured()) {
    return {
      industries: [],
      error: "Supabase 환경 변수가 없습니다. supabase.env.example 을 참고해 .env.local 을 만드세요.",
      scannedRows: 0,
    };
  }

  const supabase = createSupabaseServerClient();
  const seen = new Set<string>();
  let from = 0;
  let scannedRows = 0;

  for (;;) {
    const { data, error } = await supabase
      .from("feedback_data")
      .select("industry")
      .range(from, from + PAGE_SIZE - 1);

    if (error) {
      return {
        industries: filterIndustriesForUi(sortKo([...seen])),
        error: error.message,
        scannedRows,
      };
    }

    if (!data?.length) {
      break;
    }

    scannedRows += data.length;

    for (const row of data) {
      const v = normalizeIndustry(row.industry);
      if (v) seen.add(v);
    }

    if (data.length < PAGE_SIZE) {
      break;
    }
    from += PAGE_SIZE;
  }

  return {
    industries: filterIndustriesForUi(sortKo([...seen])),
    error: null,
    scannedRows,
  };
}

function sortKo(list: string[]) {
  return list.sort((a, b) => a.localeCompare(b, "ko"));
}

/** 직무 선택 UI에 노출하지 않을 industry (부분 일치) */
function isIndustryHiddenFromUi(name: string): boolean {
  return name.includes("식음료") || name.includes("카드");
}

function filterIndustriesForUi(list: string[]): string[] {
  return list.filter((name) => !isIndustryHiddenFromUi(name));
}
