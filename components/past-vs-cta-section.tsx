"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  CURRENT_ME_IMAGE,
  PAST_VS_CAROUSEL_SLIDES,
} from "@/lib/past-vs-carousel-images";
import { hero3DLime } from "@/lib/hero-text-styles";

const INTERVAL_MS = 2000;
const FADE_MS = 600;

const defaultSlide = { src: CURRENT_ME_IMAGE, label: "직무" };

export function PastVsCtaSection() {
  const slides =
    PAST_VS_CAROUSEL_SLIDES.length > 0
      ? PAST_VS_CAROUSEL_SLIDES
      : [defaultSlide];
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (slides.length <= 1) return;
    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % slides.length);
    }, INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [slides.length]);

  const current = slides[index] ?? slides[0];
  const pastLabel = current.label;

  return (
    <div className="relative w-full pt-12 md:pt-16">
      <div className="relative z-10 mx-auto max-w-4xl">
        <h2
          className="text-center text-[clamp(1.55rem,5.2vw,2.65rem)] font-black leading-tight text-[#CCFF00]"
          style={hero3DLime}
        >
          과거의 나를 이길 수 있나요?
        </h2>

        <div className="mt-10 flex flex-col items-center justify-center gap-6 md:mt-12 md:flex-row md:gap-8 lg:gap-12">
          <div className="flex w-full max-w-[280px] flex-col items-center gap-2">
            <p
              className="text-sm font-black tracking-tight text-gray-600 md:text-base"
              style={{
                fontFamily:
                  'var(--font-hero-display), "Malgun Gothic", "Apple SD Gothic Neo", sans-serif',
              }}
            >
              과거의 나
            </p>
            <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-gray-200 bg-[#F8F9FA] shadow-md ring-2 ring-[#0038FF]/20">
              <Image
                src={CURRENT_ME_IMAGE}
                alt="과거의 나"
                fill
                className="object-cover object-center"
                sizes="280px"
                priority
              />
            </div>
          </div>

          <div
            className="shrink-0 text-[clamp(2.5rem,8vw,4rem)] font-black leading-none text-[#CCFF00]"
            style={hero3DLime}
            aria-hidden
          >
            VS
          </div>

          <div className="flex w-full max-w-[280px] flex-col items-center gap-2">
            <p
              className="min-h-10 text-center text-sm font-black leading-snug tracking-tight text-gray-600 transition-opacity duration-500 ease-in-out md:text-base"
              style={{
                fontFamily:
                  'var(--font-hero-display), "Malgun Gothic", "Apple SD Gothic Neo", sans-serif',
              }}
            >
              {pastLabel}
            </p>
            <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-gray-200 bg-[#F8F9FA] shadow-md">
              {slides.map((slide, i) => (
                <Image
                  key={slide.src}
                  src={slide.src}
                  alt={slide.label}
                  fill
                  className={`absolute inset-0 object-cover object-center transition-opacity ease-in-out ${
                    i === index ? "z-1 opacity-100" : "z-0 opacity-0"
                  }`}
                  style={{ transitionDuration: `${FADE_MS}ms` }}
                  sizes="280px"
                  priority={i === 0}
                  aria-hidden={i !== index}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="mt-12 flex justify-center md:mt-14">
          <Link
            href="/select-role"
            className="inline-flex min-w-[min(100%,20rem)] justify-center rounded-full border-2 border-[#0038FF] bg-[#0038FF] px-12 py-3 text-center text-sm font-black text-white shadow-md transition-colors hover:border-black hover:bg-[#CCFF00] hover:text-black sm:min-w-[22rem] md:min-w-[26rem] md:px-16 md:py-3.5 md:text-base"
            style={{ fontFamily: "var(--font-hero-display), sans-serif" }}
          >
            직무 선택하러 가기
          </Link>
        </div>
      </div>
    </div>
  );
}
