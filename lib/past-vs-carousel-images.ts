/**
 * `현재의나.png`(현재의 나)를 제외한 직무 캐릭터 (랜딩 VS 캐러셀용).
 * `public/images`에 파일을 추가하면 `src`와 표시용 `label`을 함께 넣어 주세요.
 */
export type PastVsCarouselSlide = {
  src: string;
  /** 캐러셀 상단에 보이는 산업·직무 문구 */
  label: string;
};

export const PAST_VS_CAROUSEL_SLIDES: PastVsCarouselSlide[] = [
  { src: "/images/뷰티-md.png", label: "뷰티 · MD" },
  { src: "/images/자동차-품질.png", label: "자동차 · 품질" },
  { src: "/images/항공-승무원.png", label: "항공 · 승무원" },
  { src: "/images/보험-실무자.png", label: "보험 · 실무" },
  { src: "/images/it이미지.png", label: "IT" },
  { src: "/images/패션이미지.png", label: "패션" },
  { src: "/images/반도체-공정.png", label: "반도체 · 공정" },
];

export const CURRENT_ME_IMAGE = "/images/현재의나.png";
