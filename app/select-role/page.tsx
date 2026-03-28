import Link from "next/link";
import { SelectRolePanel } from "@/components/select-role-panel";
import { hero3DLime, hero3DWhite } from "@/lib/hero-text-styles";
import { fetchDistinctIndustries } from "@/lib/supabase/industries";

export const dynamic = "force-dynamic";

export default async function SelectRolePage() {
  const { industries, error } = await fetchDistinctIndustries();

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#0038FF] font-sans text-white">
      <div className="pointer-events-none absolute inset-0 z-0 bg-[linear-gradient(to_right,#ffffff15_1px,transparent_1px),linear-gradient(to_bottom,#ffffff15_1px,transparent_1px)] bg-size-[4rem_4rem]" />

      <div className="relative z-10 mx-auto max-w-[1200px] px-4 py-8 md:px-8 md:py-10">
        <Link
          href="/"
          className="text-sm font-semibold text-white/80 underline-offset-4 hover:text-[#CCFF00] hover:underline"
        >
          ← 홈으로
        </Link>

        <h1
          className="mt-4 text-[clamp(2.25rem,6.5vw,3.75rem)] font-black leading-tight tracking-tight text-[#CCFF00]"
          style={hero3DLime}
        >
          직무 선택
        </h1>
        <p
          className="mt-4 max-w-xl text-lg font-black leading-snug text-white md:text-xl"
          style={hero3DWhite}
        >
          어떤 직무로 도전해볼까요?
        </p>

        {error ? (
          <div className="mt-6 max-w-xl rounded-2xl border border-red-300/50 bg-red-500/15 px-4 py-3 text-sm font-semibold text-white">
            불러오기 실패: {error}
          </div>
        ) : null}

        <div className="mt-10">
          {industries.length === 0 && !error ? (
            <p className="text-center text-white/70">
              표시할 직무가 없습니다.
            </p>
          ) : (
            <SelectRolePanel industries={industries} />
          )}
        </div>
      </div>
    </div>
  );
}
