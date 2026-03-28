/** 흰 배경 위에 뷰포트 기준 약 10×10 격자(연한 회색 1px 선) */
export function PageGridBackground() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 z-0 bg-[linear-gradient(to_right,rgb(229_231_235)_1px,transparent_1px),linear-gradient(to_bottom,rgb(229_231_235)_1px,transparent_1px)] bg-size-[10vw_10vh]"
    />
  );
}
