import type { CSSProperties } from "react";

/** 랜딩 히어로와 동일한 3D 텍스트 (Noto Sans KR 등 --font-hero-display) */

export const heroFontFamily =
  'var(--font-hero-display), "Malgun Gothic", "Apple SD Gothic Neo", sans-serif';

export const hero3DLime: CSSProperties = {
  fontFamily: heroFontFamily,
  textShadow:
    "1px 1px 0 #001A99, 2px 2px 0 #001A99, 3px 3px 0 #001A99, 4px 4px 0 #001A99, 5px 5px 0 #001A99, 6px 6px 0 #001A99, 7px 7px 0 #001A99, 8px 8px 0 #001A99, 9px 9px 0 #001A99, 10px 10px 0 #001A99, 11px 11px 0 #001A99, 12px 12px 0 #001A99, 13px 13px 0 #001A99, 14px 14px 0 #001A99",
};

export const hero3DWhite: CSSProperties = {
  fontFamily: heroFontFamily,
  letterSpacing: "0.02em",
  WebkitTextStroke: "clamp(0.5px, 0.02em, 1.5px) #001A99",
  paintOrder: "stroke fill",
  textShadow:
    "-1px 0 0 #001A99, 1px 0 0 #001A99, 0 -1px 0 #001A99, 0 1px 0 #001A99, 2px 2px 0 #001A99, 4px 4px 0 #001A99, 6px 6px 0 #001A99, 8px 8px 0 #001A99, 10px 10px 0 #001A99, 12px 12px 0 #001A99",
};
