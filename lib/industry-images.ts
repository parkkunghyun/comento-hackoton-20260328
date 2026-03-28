const DEFAULT_IMAGE = "/images/현재의나.png";

const RULES: { test: (n: string) => boolean; src: string }[] = [
  {
    test: (n) => n.includes("뷰티") || n.includes("생활"),
    src: "/images/뷰티-md.png",
  },
  { test: (n) => n.includes("자동차"), src: "/images/자동차-품질.png" },
  { test: (n) => n.includes("항공"), src: "/images/항공-승무원.png" },
  {
    test: (n) =>
      n.includes("제약") ||
      n.includes("바이오") ||
      /pharma|biotech/i.test(n),
    src: "/images/반도체-공정.png",
  },
  {
    test: (n) => n.includes("회계") || n.includes("컨설팅"),
    src: "/images/보험-실무자.png",
  },
  {
    test: (n) =>
      /\bIT\b/i.test(n) ||
      n.includes("IT") ||
      n.includes("아이티") ||
      /^it$/i.test(n.trim()),
    src: "/images/it이미지.png",
  },
  {
    test: (n) => n.includes("패션") || /\bfashion\b/i.test(n),
    src: "/images/패션이미지.png",
  },
];

export function getIndustryCharacterSrc(industry: string): string {
  const n = industry.trim();
  for (const r of RULES) {
    if (r.test(n)) return r.src;
  }
  return DEFAULT_IMAGE;
}
