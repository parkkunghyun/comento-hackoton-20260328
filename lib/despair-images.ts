/** 직무 문자열 → 좌절 컨셉 이미지 (`public/images`) */
const RULES: { test: (n: string) => boolean; src: string }[] = [
  { test: (n) => n.includes("뷰티") || n.includes("생활"), src: "/images/뷰티-절망.png" },
  { test: (n) => n.includes("자동차"), src: "/images/자동차-절망.png" },
  { test: (n) => n.includes("항공"), src: "/images/항공-절망.png" },
  {
    test: (n) =>
      /\bIT\b/i.test(n) ||
      n.includes("IT") ||
      n.includes("아이티") ||
      /^it$/i.test(n.trim()),
    src: "/images/it-절망.png",
  },
  {
    test: (n) =>
      n.includes("보험") || n.includes("회계") || n.includes("컨설팅"),
    src: "/images/보험-절망.png",
  },
  {
    test: (n) =>
      n.includes("제약") ||
      n.includes("바이오") ||
      /pharma|biotech/i.test(n),
    src: "/images/반도체-절망.png",
  },
];

const FALLBACK = "/images/뷰티-절망.png";

export function getDespairImageSrc(industry: string): string {
  const n = industry.trim();
  for (const r of RULES) {
    if (r.test(n)) return r.src;
  }
  return FALLBACK;
}
