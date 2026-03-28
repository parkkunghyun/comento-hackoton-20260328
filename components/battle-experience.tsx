"use client";

import Image from "next/image";
import Link from "next/link";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { StructuredFeedback } from "@/lib/ai/structure-feedback";
import { CURRENT_ME_IMAGE } from "@/lib/past-vs-carousel-images";
import { PageGridBackground } from "@/components/page-grid-background";
import type {
  BattleAssignmentGroup,
  BattleScenarioBundle,
} from "@/lib/supabase/battle-scenario";
import { getDespairImageSrc } from "@/lib/despair-images";
import { getIndustryCharacterSrc } from "@/lib/industry-images";
import { hero3DLime, heroFontFamily } from "@/lib/hero-text-styles";

const VICTORY_VIDEO_SRC = "/images/승리비디오.mp4";

/** 희망 이미지 4초 → 절망으로 크로스페이드 후 피드백 화면으로 */
const INTRO_TO_DESPAIR_MS = 4000;
const INTRO_CROSSFADE_MS = 700;
const INTRO_TO_OUTCOME_MS = INTRO_TO_DESPAIR_MS + INTRO_CROSSFADE_MS + 450;

/** 흰색 → 연한 회색(#E8EAEE 근처)으로 진행도 t(0~1)에 따라 보간 */
function battleBackgroundAtProgress(t: number): string {
  const u = Math.min(1, Math.max(0, t));
  const r = Math.round(255 - u * 27);
  const g = Math.round(255 - u * 25);
  const b = Math.round(255 - u * 22);
  return `rgb(${r},${g},${b})`;
}

type Phase = "intro" | "outcome" | "victory";

type Props = {
  industryParam: string;
  bundle: BattleScenarioBundle | null;
  supabaseError: string | null;
};

function BattleShell({
  bgColor,
  children,
}: {
  bgColor: string;
  children: ReactNode;
}) {
  return (
    <div
      className="relative min-h-screen font-sans text-gray-900 transition-[background-color] duration-700 ease-out"
      style={{ backgroundColor: bgColor }}
    >
      <PageGridBackground />
      <div className="relative z-10">{children}</div>
    </div>
  );
}

export function BattleExperience({
  industryParam,
  bundle,
  supabaseError,
}: Props) {
  const [phase, setPhase] = useState<Phase>("intro");
  const [assignmentIndex, setAssignmentIndex] = useState(0);
  const [variantIndex, setVariantIndex] = useState(0);
  const [structured, setStructured] = useState<StructuredFeedback | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [introMood, setIntroMood] = useState<"hope" | "despair">("hope");
  const [polishedProblem, setPolishedProblem] = useState<string | null>(null);
  const [problemPolishLoading, setProblemPolishLoading] = useState(false);
  const [problemPolishError, setProblemPolishError] = useState<string | null>(
    null,
  );
  /** 같은 직무 세션에서 희망→절망 인트로는 최초 1회만(뒤로 가기 시 바로 문제 화면). */
  const cinematicIntroDoneRef = useRef(false);

  const assignments = bundle?.assignments ?? [];
  const assignmentCount = assignments.length;

  const activeAssignment = useMemo(() => {
    if (!assignments.length) return null;
    const i = Math.min(assignmentIndex, assignments.length - 1);
    return assignments[i] ?? null;
  }, [assignments, assignmentIndex]);

  const activeVariant = useMemo(() => {
    if (!activeAssignment?.variants.length) return null;
    const i = Math.min(variantIndex, activeAssignment.variants.length - 1);
    return activeAssignment.variants[i] ?? null;
  }, [activeAssignment, variantIndex]);

  const content = activeVariant?.content?.trim() ?? "";

  const stepTitle = useMemo(
    () => activeAssignment?.displayTitle?.trim() ?? "",
    [activeAssignment],
  );
  const stepDescription = useMemo(
    () => activeAssignment?.displayDescription?.trim() ?? "",
    [activeAssignment],
  );

  /** 시네마틱 인트로는 직무당 1회(첫 과제만). 이후 구간은 과제별 outcome만. */
  const bgProgress = useMemo(() => {
    if (assignmentCount < 1) return 0;
    if (phase === "victory") return 1;
    const segments = 1 + assignmentCount;
    if (phase === "intro") return 0;
    return (1 + assignmentIndex) / segments;
  }, [phase, assignmentIndex, assignmentCount]);

  const shellBg = battleBackgroundAtProgress(bgProgress);

  useEffect(() => {
    if (phase !== "outcome") return;
    if (!content) {
      setStructured(null);
      setAiError("피드백 본문(content)이 없어 요약할 수 없습니다.");
      return;
    }

    let cancelled = false;
    setStructured(null);
    setAiLoading(true);
    setAiError(null);

    (async () => {
      try {
        const res = await fetch("/api/battle/structure-feedback", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content }),
        });
        const json: unknown = await res.json();
        if (cancelled) return;
        if (!res.ok) {
          const msg =
            json &&
            typeof json === "object" &&
            "error" in json &&
            typeof (json as { error: unknown }).error === "string"
              ? (json as { error: string }).error
              : `요청 실패 (${res.status})`;
          setAiError(msg);
          return;
        }
        const data = json as StructuredFeedback;
        setStructured({
          missed_points: Array.isArray(data.missed_points) ? data.missed_points : [],
          strengths: Array.isArray(data.strengths) ? data.strengths : [],
          improvement_directions: Array.isArray(data.improvement_directions)
            ? data.improvement_directions
            : [],
        });
      } catch (e) {
        if (!cancelled) {
          setAiError(e instanceof Error ? e.message : "네트워크 오류");
        }
      } finally {
        if (!cancelled) setAiLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [phase, content]);

  useEffect(() => {
    if (phase !== "outcome") {
      setPolishedProblem(null);
      setProblemPolishLoading(false);
      setProblemPolishError(null);
      return;
    }
    const raw = stepDescription.trim();
    if (!raw) {
      setPolishedProblem(null);
      setProblemPolishLoading(false);
      setProblemPolishError(null);
      return;
    }

    let cancelled = false;
    setPolishedProblem(null);
    setProblemPolishLoading(true);
    setProblemPolishError(null);

    (async () => {
      try {
        const res = await fetch("/api/battle/polish-description", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ description: raw }),
        });
        const json: unknown = await res.json();
        if (cancelled) return;
        if (!res.ok) {
          const msg =
            json &&
            typeof json === "object" &&
            "error" in json &&
            typeof (json as { error: unknown }).error === "string"
              ? (json as { error: string }).error
              : `요청 실패 (${res.status})`;
          setProblemPolishError(msg);
          return;
        }
        const polished =
          json &&
          typeof json === "object" &&
          "polished" in json &&
          typeof (json as { polished: unknown }).polished === "string"
            ? (json as { polished: string }).polished.trim()
            : "";
        if (polished) setPolishedProblem(polished);
        else setProblemPolishError("문항 정리 결과가 비어 있습니다.");
      } catch (e) {
        if (!cancelled) {
          setProblemPolishError(
            e instanceof Error ? e.message : "네트워크 오류",
          );
        }
      } finally {
        if (!cancelled) setProblemPolishLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [phase, assignmentIndex, stepDescription]);

  useEffect(() => {
    if (phase !== "intro" || assignmentIndex !== 0) return;
    if (cinematicIntroDoneRef.current) {
      setVariantIndex(0);
      setStructured(null);
      setAiError(null);
      setPhase("outcome");
      return;
    }
    setIntroMood("hope");
    const toDespair = window.setTimeout(() => {
      setIntroMood("despair");
    }, INTRO_TO_DESPAIR_MS);
    const toOutcome = window.setTimeout(() => {
      cinematicIntroDoneRef.current = true;
      setVariantIndex(0);
      setStructured(null);
      setAiError(null);
      setPhase("outcome");
    }, INTRO_TO_OUTCOME_MS);
    return () => {
      window.clearTimeout(toDespair);
      window.clearTimeout(toOutcome);
    };
  }, [phase, assignmentIndex]);

  if (!industryParam) {
    return (
      <BattleShell bgColor="#ffffff">
        <div className="mx-auto max-w-lg px-4 py-10">
          <Link
            href="/select-role"
            className="text-sm font-semibold text-gray-600 hover:text-[#0038FF] hover:underline"
          >
            ← 직무 선택
          </Link>
          <p className="mt-6 text-gray-700">직무가 지정되지 않았습니다.</p>
        </div>
      </BattleShell>
    );
  }

  if (supabaseError) {
    return (
      <BattleShell bgColor="#ffffff">
        <div className="mx-auto max-w-lg px-4 py-10">
          <BackLink />
          <p className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            데이터를 불러오지 못했습니다: {supabaseError}
          </p>
        </div>
      </BattleShell>
    );
  }

  if (!bundle || !assignments.length) {
    return (
      <BattleShell bgColor="#ffffff">
        <div className="mx-auto max-w-lg px-4 py-10">
          <BackLink />
          <p className="mt-6 text-gray-700">
            이 산업에 맞는 과제·피드백 행을 찾지 못했습니다. Supabase{" "}
            <code className="rounded bg-gray-100 px-1 text-xs">feedback_data</code>에{" "}
            <code className="rounded bg-gray-100 px-1 text-xs">industry</code>(또는{" "}
            <code className="rounded bg-gray-100 px-1 text-xs">mid_category</code>),{" "}
            <code className="rounded bg-gray-100 px-1 text-xs">assignment_id</code>,{" "}
            <code className="rounded bg-gray-100 px-1 text-xs">assignment_key</code>,{" "}
            <code className="rounded bg-gray-100 px-1 text-xs">description</code>(문제),{" "}
            <code className="rounded bg-gray-100 px-1 text-xs">content</code>(피드백)를
            확인해 주세요. 같은 <code className="rounded bg-gray-100 px-1 text-xs">
              assignment_id
            </code>끼리 묶이고 id 오름차순으로 진행됩니다. id가 없으면{" "}
            <code className="rounded bg-gray-100 px-1 text-xs">assignment_key</code> 기준입니다.
          </p>
        </div>
      </BattleShell>
    );
  }

  const industryDisplay = bundle.industry?.trim() || industryParam;
  const jobDisplay = bundle.mid_category?.trim() || "—";
  const midLabel =
    bundle.mid_category?.trim() || bundle.industry?.trim() || industryParam;

  const characterSrc = getIndustryCharacterSrc(bundle.industryQuery);
  const despairSrc = getDespairImageSrc(bundle.industryQuery);
  const variantCount = activeAssignment?.variants.length ?? 0;
  const safeVariantIndex = Math.min(variantIndex, Math.max(0, variantCount - 1));
  const safeAssignmentIndex = Math.min(
    assignmentIndex,
    Math.max(0, assignmentCount - 1),
  );
  const hasNextAssignment = safeAssignmentIndex < assignmentCount - 1;

  if (phase === "victory") {
    return (
      <BattleShell bgColor={shellBg}>
        <VictoryCelebration industryLabel={industryDisplay} jobLabel={jobDisplay} />
      </BattleShell>
    );
  }

  return (
    <BattleShell bgColor={shellBg}>
      <div className="mx-auto max-w-6xl px-4 py-6 pb-12 md:px-6 md:py-8">
        <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <BackLink />
          <JobBadge industryName={industryDisplay} jobName={jobDisplay} />
        </header>

        <div className="mt-4 flex flex-col gap-6 lg:mt-6 lg:flex-row lg:items-start lg:gap-8">
          <div className="min-w-0 flex-1">
            {phase === "intro" ? (
              <section className="mx-auto flex max-w-lg flex-col items-center px-1 pt-2 md:max-w-xl md:pt-4">
                <div className="w-full text-center">
                  <p className="text-[0.9375rem] font-medium leading-[1.65] text-gray-600 md:text-base">
                    과제를 기대하며 제출했지만, 결과는 기대에 미치지 못했습니다.
                  </p>
                  <p className="mt-2.5 text-[0.9375rem] font-medium leading-[1.65] text-gray-600 md:text-base">
                    무엇이 부족한지 막막하게 느껴집니다.
                  </p>
                  <p className="mt-5 text-[11px] font-medium tracking-wide text-gray-400 md:text-xs">
                    잠시 후 자동으로 이어집니다…
                  </p>
                </div>

                <div className="mt-8 w-full max-w-[min(100%,380px)] sm:max-w-[420px] md:mt-10 md:max-w-[460px]">
                  <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-[#E8EAEE]">
                    <div
                      className={`absolute inset-0 transition-opacity ease-in-out ${
                        introMood === "hope" ? "opacity-100" : "opacity-0"
                      }`}
                      style={{
                        transitionDuration: `${INTRO_CROSSFADE_MS}ms`,
                      }}
                    >
                      <Image
                        src={characterSrc}
                        alt={`${midLabel} 캐릭터`}
                        fill
                        className="object-cover object-center"
                        sizes="(max-width: 768px) 90vw, 460px"
                        priority
                      />
                    </div>
                    <div
                      className={`absolute inset-0 transition-opacity ease-in-out ${
                        introMood === "despair" ? "opacity-100" : "opacity-0"
                      }`}
                      style={{
                        transitionDuration: `${INTRO_CROSSFADE_MS}ms`,
                      }}
                    >
                      <Image
                        src={despairSrc}
                        alt={`${midLabel} 좌절`}
                        fill
                        className="object-cover object-center"
                        sizes="(max-width: 768px) 90vw, 460px"
                      />
                    </div>
                  </div>
                </div>
              </section>
            ) : (
              <section className="space-y-5">
            {(stepTitle || stepDescription) && (
              <div className="rounded-2xl border border-gray-100 bg-white/95 p-4 shadow-[0_2px_20px_rgba(0,0,0,0.04)] backdrop-blur-sm md:p-5">
                {stepTitle ? (
                  <h2 className="text-base font-black tracking-tight text-gray-900 md:text-lg">
                    {stepTitle}
                  </h2>
                ) : null}
                {stepDescription ? (
                  <div className={stepTitle ? "mt-3" : "mt-0"}>
                    <p className="text-[10px] font-black uppercase tracking-wider text-[#0038FF]">
                      문제
                    </p>
                    {problemPolishLoading ? (
                      <div className="mt-2 space-y-2">
                        <div className="h-3 w-full animate-pulse rounded bg-gray-200" />
                        <div className="h-3 w-[92%] max-w-full animate-pulse rounded bg-gray-200" />
                        <div className="h-3 w-[78%] max-w-full animate-pulse rounded bg-gray-200" />
                        <p className="text-xs text-gray-400">
                          문항을 읽기 쉽게 정리하는 중…
                        </p>
                      </div>
                    ) : (
                      <>
                        <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-gray-800 md:text-[0.95rem]">
                          {polishedProblem?.trim() || stepDescription}
                        </p>
                        {problemPolishError ? (
                          <p className="mt-1 text-[10px] text-amber-700">
                            AI 정리를 쓰지 못해 원문을 표시했습니다.
                          </p>
                        ) : null}
                      </>
                    )}
                  </div>
                ) : null}
              </div>
            )}

            <div className="flex flex-col items-stretch gap-5 py-1 md:flex-row md:items-center md:justify-center md:gap-6 md:py-2 lg:gap-8">
              <VsImageSlot
                label="과거의 나"
                alt={`${midLabel} 좌절`}
                src={despairSrc}
              />
              <div
                className="shrink-0 self-center text-[clamp(2rem,7vw,3rem)] font-black leading-none text-[#CCFF00]"
                style={hero3DLime}
                aria-hidden
              >
                VS
              </div>
              <VsImageSlot
                label="현재의 나"
                alt="현재의 나"
                src={CURRENT_ME_IMAGE}
              />
            </div>

            <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white/95 shadow-[0_2px_24px_rgba(0,0,0,0.06)] backdrop-blur-sm">
              <div className="p-4 md:p-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                  <h2 className="text-sm font-black tracking-tight text-gray-900 md:text-base">
                    멘토 피드백 핵심 정리
                  </h2>
                  <div className="flex flex-wrap items-center gap-2">
                    {variantCount > 0 ? (
                      <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-bold text-gray-600">
                        이 과제 피드백 {safeVariantIndex + 1} / {variantCount}
                      </span>
                    ) : null}
                    {variantCount > 1 ? (
                      <button
                        type="button"
                        onClick={() => {
                          setVariantIndex((i) => (i + 1) % variantCount);
                          setAiError(null);
                        }}
                        className="rounded-full border border-[#0038FF] bg-white px-3 py-1 text-xs font-black text-[#0038FF] transition hover:bg-[#EEF2FF]"
                      >
                        다른 피드백 보기
                      </button>
                    ) : null}
                  </div>
                </div>

                {aiLoading ? (
                  <div className="mt-4 flex flex-col items-center gap-3 rounded-xl border border-dashed border-gray-200 bg-gray-50 py-8 text-center text-sm text-gray-500">
                    <div className="h-7 w-7 animate-spin rounded-full border-2 border-[#0038FF] border-t-transparent" />
                    <p>AI가 피드백을 정리하고 있어요…</p>
                  </div>
                ) : aiError ? (
                  <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                    {aiError}
                  </div>
                ) : structured ? (
                  <div className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-3 lg:gap-4">
                    <FeedbackBlock
                      title="놓친 포인트"
                      items={structured.missed_points}
                      variant="missed"
                    />
                    <FeedbackBlock
                      title="잘한 점"
                      items={structured.strengths}
                      variant="strength"
                    />
                    <FeedbackBlock
                      title="개선 방향"
                      items={structured.improvement_directions}
                      variant="improve"
                    />
                  </div>
                ) : null}
              </div>
            </div>

            <div className="rounded-2xl border border-[#0038FF]/30 bg-linear-to-b from-white to-[#EEF2FF] p-5 text-center shadow-md md:p-6">
              <p className="text-sm font-bold leading-relaxed text-[#001A99] md:text-base">
                {hasNextAssignment
                  ? "이제 부족한 부분을 알고, 다음 과제로 넘어갈 수 있어요."
                  : "모든 과제를 마쳤어요. 이제 과거의 나를 이긴 순간을 확인해 보세요."}
              </p>
              {hasNextAssignment ? (
                <button
                  type="button"
                  onClick={() => {
                    setAssignmentIndex((i) => i + 1);
                    setVariantIndex(0);
                    setPhase("outcome");
                    setStructured(null);
                    setAiError(null);
                  }}
                  className="mt-4 inline-flex w-full max-w-xs justify-center rounded-xl border-2 border-black bg-[#CCFF00] px-6 py-3 text-sm font-black text-black shadow-[3px_3px_0_#001A99] transition hover:translate-y-0.5 hover:shadow-[2px_2px_0_#001A99] md:text-base"
                >
                  다음 단계 가기
                </button>
              ) : (
                <div className="mt-4 flex flex-col items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setPhase("victory")}
                    className="inline-flex w-full max-w-sm justify-center rounded-xl border-2 border-black bg-[#CCFF00] px-8 py-3.5 text-base font-black text-black shadow-[4px_4px_0_#001A99] transition hover:translate-y-0.5 hover:shadow-[3px_3px_0_#001A99] md:text-lg"
                    style={{ fontFamily: heroFontFamily }}
                  >
                    승리하기
                  </button>
                  <Link
                    href="/select-role"
                    className="text-xs font-semibold text-gray-500 underline-offset-4 hover:text-[#0038FF] hover:underline"
                  >
                    직무 선택으로 바로 가기
                  </Link>
                </div>
              )}
            </div>

            <Link
              href="/select-role"
              className="block w-full py-1 text-center text-xs font-semibold text-gray-400 hover:text-[#0038FF]"
            >
              ← 직무 선택
            </Link>
              </section>
            )}
          </div>

          {phase === "outcome" ? (
            <aside
              className="w-full shrink-0 lg:sticky lg:top-6 lg:w-56 lg:self-start"
              aria-label="과제 진행 상황"
            >
              <BattleProgressSidebar
                assignments={assignments}
                assignmentIndex={safeAssignmentIndex}
              />
            </aside>
          ) : null}
        </div>
      </div>
    </BattleShell>
  );
}

function VictoryCelebration({
  industryLabel,
  jobLabel,
}: {
  industryLabel: string;
  jobLabel: string;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    el.muted = true;
    el.play().catch(() => {});
  }, []);

  return (
    <div className="relative mx-auto w-full max-w-6xl px-3 py-6 pb-14 sm:px-5 md:px-8 md:py-10 md:pb-16">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-linear-to-b from-[#CCFF00]/15 to-transparent" />

      <div className="relative text-center">
        <span className="inline-flex rounded-full border-2 border-black bg-[#CCFF00] px-4 py-1 text-xs font-black tracking-widest text-black shadow-sm">
          ALL CLEAR
        </span>

        <h1
          className="mx-auto mt-5 max-w-2xl text-[clamp(1.65rem,5.5vw,2.35rem)] font-black leading-tight tracking-tight text-[#CCFF00] md:mt-6"
          style={hero3DLime}
        >
          과거의 나를 이겼습니다!
        </h1>

        <p className="mx-auto mt-3 max-w-xl text-sm font-bold text-gray-600 md:mt-4 md:text-base">
          <span className="text-black">{industryLabel}</span>
          {jobLabel && jobLabel !== "—" ? (
            <>
              {" "}
              · <span className="text-[#0038FF]">{jobLabel}</span>
            </>
          ) : null}{" "}
          로 이어진 모든 과제를 마쳤어요.
        </p>

        <div className="relative mx-auto mt-8 w-full max-w-[min(100%,min(1240px,96vw))] overflow-hidden rounded-2xl border-4 border-black bg-black shadow-[8px_8px_0_#001A99] ring-4 ring-[#CCFF00]/40 md:mt-10 md:rounded-3xl">
          <video
            ref={videoRef}
            className="aspect-video w-full object-cover"
            src={VICTORY_VIDEO_SRC}
            playsInline
            muted
            loop
            controls
            aria-label="승리 축하 영상"
          />
        </div>

        <p className="mt-6 text-xs font-semibold text-gray-500">
          영상에 소리가 있다면 재생 후 음소거를 해제해 보세요.
        </p>

        <Link
          href="/select-role"
          className="mt-8 inline-flex min-w-[min(100%,18rem)] justify-center rounded-xl border-2 border-[#0038FF] bg-[#0038FF] px-8 py-3.5 text-sm font-black text-white shadow-lg transition hover:bg-[#002ECC] md:text-base"
          style={{ fontFamily: heroFontFamily }}
        >
          다른 직무로 다시 도전하기
        </Link>

        <div className="mt-6">
          <Link
            href="/"
            className="text-sm font-semibold text-gray-500 hover:text-[#0038FF] hover:underline"
          >
            ← 홈으로
          </Link>
        </div>
      </div>
    </div>
  );
}

function VsImageSlot({
  label,
  src,
  alt,
}: {
  label: string;
  src: string;
  alt: string;
}) {
  return (
    <div className="mx-auto flex min-w-0 w-full max-w-[min(100%,300px)] flex-1 flex-col items-center gap-2.5 sm:max-w-[min(100%,340px)] md:max-w-[min(42vw,380px)] lg:max-w-[400px]">
      <span className="text-[11px] font-black uppercase tracking-wide text-gray-500">
        {label}
      </span>
      <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-[#E8EAEE] md:rounded-2xl">
        <Image
          src={src}
          alt={alt}
          fill
          className="object-cover object-center"
          sizes="(max-width: 768px) 42vw, (max-width: 1200px) 38vw, 400px"
        />
      </div>
    </div>
  );
}

function JobBadge({
  industryName,
  jobName,
}: {
  industryName: string;
  jobName: string;
}) {
  return (
    <div
      className="inline-flex w-fit max-w-full flex-wrap items-center gap-x-3 gap-y-1.5 rounded-xl border border-gray-200 bg-white/95 px-3 py-2 shadow-sm backdrop-blur-sm sm:flex-nowrap"
      style={{ fontFamily: heroFontFamily }}
    >
      <span className="inline-flex min-w-0 max-w-full items-center gap-1.5">
        <span className="shrink-0 text-xs font-bold text-gray-600 md:text-sm">
          산업:
        </span>
        <span className="min-w-0 truncate text-sm font-black tracking-tight text-black md:text-base">
          {industryName}
        </span>
      </span>
      <span
        className="hidden h-3.5 w-px shrink-0 bg-gray-200 sm:inline-block"
        aria-hidden
      />
      <span className="inline-flex min-w-0 max-w-full items-center gap-1.5">
        <span className="shrink-0 text-xs font-bold text-gray-600 md:text-sm">
          직무:
        </span>
        <span
          className={`min-w-0 truncate text-sm font-black tracking-tight md:text-base ${
            jobName === "—"
              ? "font-bold text-gray-400 text-shadow-none"
              : "text-[#CCFF00] [text-shadow:0_1px_0_#001A99,1px_1px_0_#001A99]"
          }`}
        >
          {jobName}
        </span>
      </span>
    </div>
  );
}

function BattleProgressSidebar({
  assignments,
  assignmentIndex,
}: {
  assignments: BattleAssignmentGroup[];
  assignmentIndex: number;
}) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white/90 p-3 shadow-sm backdrop-blur-sm md:p-4">
      <p className="text-[10px] font-black uppercase tracking-wider text-gray-500">
        과제 진행
      </p>
      <ul className="mt-3 flex flex-row gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
        {assignments.map((a, i) => {
          const done = i < assignmentIndex;
          const current = i === assignmentIndex;
          /** 과제별 주제 구분: 문제 본문(description) 우선, 없으면 제목 */
          const preview =
            a.displayDescription?.trim() || a.displayTitle?.trim() || "";
          return (
            <li key={`sidebar-assignment-${i}`} className="shrink-0 lg:shrink">
              <div
                className={`flex min-w-30 flex-col gap-0.5 rounded-xl border px-3 py-2.5 text-left transition lg:min-w-0 ${
                  done
                    ? "border-emerald-200 bg-emerald-50/90"
                    : current
                      ? "border-[#0038FF] bg-[#EEF2FF]/90 shadow-sm ring-1 ring-[#0038FF]/20"
                      : "border-gray-100 bg-gray-50/80 opacity-80"
                }`}
              >
                <span className="text-[11px] font-black text-gray-800">
                  과제 {i + 1}
                </span>
                {preview ? (
                  <span className="line-clamp-3 text-[10px] font-medium leading-snug text-gray-600">
                    {preview}
                  </span>
                ) : null}
                <span
                  className={`mt-1 text-[9px] font-bold uppercase tracking-wide ${
                    done
                      ? "text-emerald-700"
                      : current
                        ? "text-[#0038FF]"
                        : "text-gray-400"
                  }`}
                >
                  {done ? "완료" : current ? "진행 중" : "남음"}
                </span>
              </div>
            </li>
          );
        })}
      </ul>
      {assignmentIndex >= assignments.length - 1 ? (
        <p className="mt-3 border-t border-gray-100 pt-3 text-center text-[10px] font-bold leading-snug text-[#001A99]">
          아래 <span className="text-black">「승리하기」</span>로 마무리할 수 있어요.
        </p>
      ) : null}
    </div>
  );
}

function BackLink() {
  return (
    <Link
      href="/select-role"
      className="text-sm font-semibold text-gray-600 hover:text-[#0038FF] hover:underline"
    >
      ← 직무 선택
    </Link>
  );
}

function FeedbackBlock({
  title,
  items,
  variant,
}: {
  title: string;
  items: string[];
  variant: "missed" | "strength" | "improve";
}) {
  const styles = {
    missed: "border-amber-200/90 bg-amber-50/90",
    strength: "border-emerald-200/90 bg-emerald-50/90",
    improve: "border-[#0038FF]/30 bg-[#EEF2FF]/90",
  }[variant];

  return (
    <div className={`flex min-h-0 flex-col rounded-xl border p-3.5 ${styles} md:p-4`}>
      <h3 className="border-b border-black/5 pb-2 text-xs font-black text-gray-800 md:text-sm">
        {title}
      </h3>
      {items.length === 0 ? (
        <p className="mt-2 text-xs text-gray-500">항목 없음</p>
      ) : (
        <ul className="mt-2 list-disc space-y-2.5 pl-4 text-sm leading-relaxed text-gray-800 marker:text-[#0038FF]">
          {items.map((line, i) => (
            <li key={`${title}-${i}`} className="pl-0.5">
              {line}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
