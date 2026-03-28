import Link from "next/link";
import { PastVsCtaSection } from "@/components/past-vs-cta-section";

const heroFont = {
  fontFamily:
    'var(--font-hero-display), "Malgun Gothic", "Apple SD Gothic Neo", sans-serif',
  textShadow:
    "1px 1px 0 #001A99, 2px 2px 0 #001A99, 3px 3px 0 #001A99, 4px 4px 0 #001A99, 5px 5px 0 #001A99, 6px 6px 0 #001A99, 7px 7px 0 #001A99, 8px 8px 0 #001A99, 9px 9px 0 #001A99, 10px 10px 0 #001A99, 11px 11px 0 #001A99, 12px 12px 0 #001A99, 13px 13px 0 #001A99, 14px 14px 0 #001A99",
} as const;

/** White hero line: slight spacing + thin stroke so 3D shadow stays crisp on Hangul */
const heroFontPresent = {
  ...heroFont,
  letterSpacing: "0.03em",
  WebkitTextStroke: "clamp(0.5px, 0.02em, 1.5px) #001A99",
  paintOrder: "stroke fill" as const,
  textShadow:
    "-1px 0 0 #001A99, 1px 0 0 #001A99, 0 -1px 0 #001A99, 0 1px 0 #001A99, 2px 2px 0 #001A99, 4px 4px 0 #001A99, 6px 6px 0 #001A99, 8px 8px 0 #001A99, 10px 10px 0 #001A99, 12px 12px 0 #001A99",
} as const;

// --- Custom SVG Components for Hand-Drawn Accents ---

const ArrowGreenLeft = () => (
  <svg
    viewBox="0 0 100 100"
    className="h-full w-full overflow-visible stroke-current text-[#CCFF00]"
    fill="none"
    strokeWidth="6"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M10,90 C 10,40 40,20 60,50 C 70,65 80,75 95,70" />
    <path d="M80,55 L95,70 L85,85" />
  </svg>
);

const ArrowGreenRight = () => (
  <svg
    viewBox="0 0 100 100"
    className="h-full w-full overflow-visible stroke-current text-[#CCFF00]"
    fill="none"
    strokeWidth="6"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M90,10 C 80,60 60,80 40,60 C 20,40 40,20 60,30 C 80,40 70,70 50,80" />
    <path d="M65,75 L50,80 L55,65" />
  </svg>
);

const ArrowBlack1 = () => (
  <svg
    viewBox="0 0 100 100"
    className="h-full w-full overflow-visible stroke-current text-black"
    fill="none"
    strokeWidth="5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M20,80 Q 40,20 80,40" />
    <path d="M60,20 L80,40 L50,60" />
  </svg>
);

const ArrowBlack2 = () => (
  <svg
    viewBox="0 0 100 100"
    className="h-full w-full overflow-visible stroke-current text-black"
    fill="none"
    strokeWidth="5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M20,80 Q 40,20 80,40" />
    <path d="M60,20 L80,40 L50,60" />
  </svg>
);

const CircularBadge = () => (
  <div className="relative flex h-28 w-28 cursor-pointer items-center justify-center rounded-full border-[3px] border-black/5 bg-[#CCFF00] shadow-xl transition-transform hover:scale-105 md:h-36 md:w-36 rotate-12">
    <div className="absolute inset-1 animate-[spin_10s_linear_infinite]">
      <svg viewBox="0 0 100 100" className="h-full w-full">
        <path
          id="circlePath"
          d="M 50, 50 m -36, 0 a 36,36 0 1,1 72,0 a 36,36 0 1,1 -72,0"
          fill="none"
        />
        <text
          className="text-[11px] font-black tracking-[0.18em] uppercase"
          fill="black"
        >
          <textPath href="#circlePath" startOffset="0%">
            과거의 나와 대결하러 가기
          </textPath>
        </text>
      </svg>
    </div>
    <div className="absolute inset-0 flex items-center justify-center">
      <svg
        viewBox="0 0 100 100"
        className="h-10 w-10 overflow-visible stroke-current text-black"
        fill="none"
        strokeWidth="8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M20,80 Q 40,50 30,30 T 80,20" />
        <path d="M60,10 L80,20 L70,40" />
      </svg>
    </div>
  </div>
);

export default function Home() {
  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-hidden bg-[#0038FF] font-sans selection:bg-[#CCFF00] selection:text-black">
      {/* Background Grid */}
      <div className="pointer-events-none absolute inset-0 z-0 bg-[linear-gradient(to_right,#ffffff15_1px,transparent_1px),linear-gradient(to_bottom,#ffffff15_1px,transparent_1px)] bg-[size:4rem_4rem]" />

      {/* Navbar */}
      <nav className="relative z-20 mx-auto flex w-full max-w-[1440px] items-center justify-between px-6 py-6 md:px-10 md:py-8">
        <div className="flex items-center gap-1">
          <div className="relative rounded-2xl rounded-bl-sm bg-white px-3 py-1.5 text-xs font-black tracking-tight text-black shadow-sm md:text-sm">
            과거
            <div
              className="absolute -bottom-1.5 left-0 h-3 w-3 bg-white"
              style={{ clipPath: "polygon(0 0, 100% 0, 0 100%)" }}
            />
          </div>
          <div className="rounded-full border-[1.5px] border-white bg-[#CCFF00] px-3 py-1.5 text-xs font-black text-black shadow-sm md:text-sm">
            현재
          </div>
        </div>

        <div className="hidden items-center space-x-2 md:flex">
          {(
            [
              { label: "소개", href: "#intro" },
              { label: "내 기록", href: "#" },
              { label: "보상", href: "#" },
              { label: "이벤트", href: "#" },
            ] as const
          ).map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="rounded-full border border-white/30 px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/10"
            >
              {item.label}
            </a>
          ))}
        </div>

        <Link
          href="/select-role"
          className="rounded-full border border-white px-4 py-2 text-center text-[11px] font-semibold leading-tight text-white transition-colors hover:bg-white hover:text-[#0038FF] sm:px-5 sm:text-xs md:text-sm"
        >
          직무 선택하러 가기
        </Link>
      </nav>

      {/* Hero Section */}
      <main className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col items-center justify-center px-4 pb-32 pt-8 md:pb-48 md:pt-12">
        <div className="relative z-10 mx-auto mb-16 mt-4 flex w-full max-w-5xl flex-col items-center justify-center text-center">
          <div className="relative z-10 flex w-full flex-col items-center space-y-2 md:space-y-4">
            <div className="relative z-30 flex w-full justify-start pl-[8%] md:pl-[22%]">
              <h1
                className="m-0 p-0 text-[clamp(3rem,10vw,140px)] font-black leading-[0.85] tracking-tight text-[#CCFF00]"
                style={heroFont}
              >
                과거의 나
              </h1>
            </div>

            <div className="relative z-20 flex w-full justify-center">
              <h1
                className="m-0 p-0 text-[clamp(5rem,15vw,220px)] font-black uppercase leading-[0.85] tracking-tight text-white"
                style={heroFont}
              >
                VS
              </h1>
            </div>

            <div className="relative z-10 flex w-full justify-start pl-[12%] md:pl-[28%]">
              <h1
                className="m-0 p-0 text-[clamp(3rem,10vw,140px)] font-black leading-[0.85] text-white"
                style={heroFontPresent}
              >
                현재의 나
              </h1>
            </div>
          </div>

          <div className="pointer-events-none absolute inset-0 h-full w-full">
            <div className="absolute bottom-[0%] left-[0%] z-20 h-24 w-24 md:left-[10%] md:h-32 md:w-32">
              <ArrowGreenLeft />
            </div>

            <div className="absolute right-[0%] top-[5%] z-20 h-24 w-24 md:right-[10%] md:h-32 md:w-32">
              <ArrowGreenRight />
            </div>

          </div>
        </div>

        <Link
          href="/select-role"
          className="pointer-events-auto absolute bottom-12 right-2 z-40 block md:bottom-16 md:right-6 lg:bottom-20 lg:right-10"
          aria-label="직무 선택하러 가기"
        >
          <CircularBadge />
        </Link>
      </main>

      <section
        id="intro"
        className="scroll-mt-24 relative z-20 mt-auto w-full rounded-t-[2.5rem] bg-white px-6 py-12 text-black shadow-[0_-20px_50px_rgba(0,0,0,0.2)] md:scroll-mt-28 md:rounded-t-[3.5rem] md:px-10 md:py-16"
      >
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 md:grid-cols-3 md:gap-8">
          <div className="relative flex min-h-64 flex-col items-center rounded-[2rem] border border-gray-100 bg-[#F8F9FA] p-8 text-center">
            <h3 className="mb-3 text-lg font-black leading-snug md:text-xl">
              1000건의 멘토 피드백 데이터
            </h3>
            <p className="mb-auto max-w-[260px] text-[11px] font-bold leading-relaxed text-black/60 md:max-w-none md:text-xs">
              {"피드백을 기반으로 만들어진 '과거의 나' 와 대결해봐요"}
            </p>

            <div className="relative mt-6 w-full max-w-[280px]">
              <div className="relative rounded-2xl border border-gray-200 bg-white p-3 shadow-md">
                <p className="mb-2 text-left text-[9px] font-black tracking-wide text-black/45">
                  피드백 로그
                </p>
                <div className="space-y-2">
                  <div className="flex gap-2 rounded-lg bg-[#EEF2FF] px-2 py-2">
                    <span className="mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0038FF]" />
                    <span className="h-2 flex-1 rounded bg-black/10" />
                  </div>
                  <div className="flex gap-2 rounded-lg bg-[#EEF2FF] px-2 py-2">
                    <span className="mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0038FF]" />
                    <div className="flex flex-1 flex-col gap-1 pt-0.5">
                      <span className="h-1.5 w-[85%] rounded bg-black/10" />
                      <span className="h-1.5 w-[60%] rounded bg-black/10" />
                    </div>
                  </div>
                  <div className="flex gap-2 rounded-lg bg-[#EEF2FF] px-2 py-2">
                    <span className="mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0038FF]" />
                    <span className="h-2 flex-1 rounded bg-black/10" />
                  </div>
                </div>
                <div className="absolute -right-2 -top-2 rounded-xl border border-black/10 bg-[#CCFF00] px-2.5 py-1.5 text-[10px] font-black shadow-md">
                  LIVE
                </div>
              </div>
              <div className="mt-3 flex items-center gap-3 rounded-2xl bg-[#0038FF] p-2.5 pr-4 text-left text-white shadow-lg">
                <img
                  src="https://api.dicebear.com/7.x/avataaars/svg?seed=pastself&backgroundColor=c0d6e4"
                  alt="과거의 나 페르소나"
                  className="h-11 w-11 shrink-0 rounded-full border-2 border-white/35 object-cover"
                  width={44}
                  height={44}
                />
                <div>
                  <p className="text-[11px] font-black leading-tight">
                    과거의 나
                  </p>
                  <p className="mt-0.5 text-[8px] font-bold leading-snug text-white/75">
                    피드백으로 학습된 나
                  </p>
                </div>
              </div>
            </div>

            <div className="absolute -right-12 bottom-8 z-30 hidden h-16 w-16 md:block">
              <ArrowBlack1 />
            </div>
          </div>

          <div className="relative flex min-h-64 flex-col items-center rounded-[2rem] border border-gray-100 bg-[#F8F9FA] p-8 text-center">
            <h3 className="mb-3 text-lg font-black leading-snug md:text-xl">
              어떤 부분을 놓쳤는지 알게 됩니다
            </h3>
            <p className="mb-auto max-w-[280px] text-[11px] font-bold leading-relaxed text-black/60 md:max-w-none md:text-xs">
              피드백을 통해 부족했던 관점을 확인하세요
            </p>

            <div className="relative mt-6 w-full max-w-[280px]">
              <div className="rounded-2xl border border-gray-200 bg-white p-3 text-left shadow-md">
                <div className="flex items-start gap-2.5">
                  <div
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-amber-500/35 bg-amber-50 text-sm font-black leading-none text-amber-700"
                    aria-hidden
                  >
                    ?
                  </div>
                  <div className="min-w-0 flex-1 pt-0.5">
                    <p className="text-[9px] font-black text-black/45">
                      놓친 부분
                    </p>
                    <div className="mt-2 space-y-1.5">
                      <div className="h-2 rounded bg-black/10" />
                      <div className="relative h-2.5 rounded-full bg-black/10">
                        <div className="absolute left-[28%] top-0 h-full w-[32%] rounded-full bg-[#CCFF00] shadow-sm ring-1 ring-black/10" />
                      </div>
                      <div className="h-2 w-[70%] rounded bg-black/10" />
                    </div>
                    <p className="mt-2 text-[8px] font-bold text-amber-800/90">
                      부족했던 관점
                    </p>
                  </div>
                </div>
                <div className="mt-3 flex items-center gap-2 rounded-xl bg-[#0038FF] px-2.5 py-2 text-white shadow-inner">
                  <svg
                    viewBox="0 0 24 24"
                    className="h-5 w-5 shrink-0 stroke-current"
                    fill="none"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden
                  >
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                  </svg>
                  <p className="text-[9px] font-bold leading-snug">
                    피드백으로 관점을 확인해요
                  </p>
                </div>
              </div>
              <div className="absolute -bottom-1 -right-1 flex h-10 w-10 items-center justify-center rounded-full border-2 border-black/10 bg-[#CCFF00] shadow-lg">
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5 stroke-current text-black"
                  fill="none"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden
                >
                  <path d="M20 6L9 17l-5-5" />
                </svg>
              </div>
            </div>

            <div className="absolute -right-12 bottom-8 z-30 hidden h-16 w-16 md:block">
              <ArrowBlack2 />
            </div>
          </div>

          <div className="relative flex min-h-64 flex-col items-center rounded-[2rem] border border-gray-100 bg-[#F8F9FA] p-8 text-center">
            <h3 className="mb-3 text-lg font-black leading-snug md:text-xl">
              이제 당신의 차례입니다
            </h3>
            <p className="mb-auto max-w-[300px] text-[11px] font-bold leading-relaxed text-black/60 md:max-w-[340px] md:text-xs">
              같은 실수를 반복하지 않으려면 직접 작성해보고 과거와의 대결에서 승리하세요!
            </p>

            <div className="relative mt-6 w-full max-w-[280px]">
              <div className="rounded-2xl border border-gray-200 bg-white p-3 text-left shadow-md">
                <div className="rounded-xl border border-black/10 bg-black/5 p-2.5">
                  <p className="text-[8px] font-black tracking-wide text-black/40">
                    과거에 작성된 답
                  </p>
                  <div className="mt-2 space-y-1.5">
                    <div className="h-2 rounded bg-black/12" />
                    <div className="h-2 w-[85%] rounded bg-black/12" />
                    <div className="h-2 w-[70%] rounded bg-black/12" />
                  </div>
                </div>

                <div className="relative z-[1] -my-1 flex justify-center">
                  <span className="rounded-full border border-black/10 bg-[#F8F9FA] px-2 py-0.5 text-[8px] font-black text-black/50 shadow-sm">
                    VS
                  </span>
                </div>

                <div className="relative rounded-xl border-2 border-[#0038FF] bg-gradient-to-b from-[#F0F4FF] to-white p-2.5 shadow-md ring-2 ring-[#0038FF]/15">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[8px] font-black leading-tight text-[#0038FF]">
                      내가 작성한 답
                    </p>
                    <span className="shrink-0 rounded-md border-2 border-black bg-[#CCFF00] px-2 py-0.5 text-[9px] font-black leading-none tracking-wide text-black shadow-sm">
                      WIN
                    </span>
                  </div>
                  <div className="mt-2 space-y-1.5">
                    <div className="flex items-center gap-1">
                      <span
                        className="inline-block h-3 w-0.5 animate-pulse rounded-sm bg-[#0038FF]"
                        aria-hidden
                      />
                      <div className="h-2 flex-1 rounded bg-[#0038FF]/20" />
                    </div>
                    <div className="h-2 rounded bg-[#0038FF]/18" />
                    <div className="h-2 w-[92%] rounded bg-[#0038FF]/18" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <PastVsCtaSection />
      </section>
    </div>
  );
}
