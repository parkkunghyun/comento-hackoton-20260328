"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { getIndustryCharacterSrc } from "@/lib/industry-images";
import { heroFontFamily } from "@/lib/hero-text-styles";

type Props = {
  industries: string[];
};

export function SelectRolePanel({ industries }: Props) {
  const [selected, setSelected] = useState<string | null>(null);

  const imageSrc = useMemo(
    () => (selected ? getIndustryCharacterSrc(selected) : null),
    [selected],
  );

  const battleHref =
    selected != null
      ? `/battle?industry=${encodeURIComponent(selected)}`
      : "#";

  return (
    <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-2 lg:gap-8 xl:gap-10">
      <ul className="flex min-w-0 max-w-md flex-col gap-1.5 lg:max-w-sm">
        {industries.map((name) => {
          const isOn = selected === name;
          return (
            <li key={name}>
              <button
                type="button"
                onClick={() => setSelected(name)}
                className={`w-full rounded-xl border-2 px-3 py-2 text-left transition-colors md:rounded-2xl md:py-2.5 ${
                  isOn
                    ? "border-[#CCFF00] bg-white/20"
                    : "border-white/30 bg-white/10 hover:border-white/50 hover:bg-white/15"
                }`}
              >
                <span className="text-sm font-black leading-snug tracking-tight text-white md:text-[0.95rem]">
                  {name}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="flex w-full flex-col items-start justify-self-start lg:sticky lg:top-24 lg:pl-0 lg:pr-4">
        <div className="relative aspect-square w-full max-w-[min(100%,340px)] overflow-hidden rounded-3xl border-2 border-white/25 bg-white/5 shadow-2xl">
          {selected && imageSrc ? (
            <Image
              src={imageSrc}
              alt={`${selected} 캐릭터`}
              fill
              className="object-cover object-center"
              sizes="(max-width: 1024px) 100vw, 340px"
              priority={false}
            />
          ) : (
            <div className="flex h-full min-h-[240px] items-center justify-center p-6 text-center text-sm font-bold text-white/50">
              왼쪽에서 직무를 선택하면
              <br />
              캐릭터가 표시됩니다
            </div>
          )}
        </div>

        {selected ? (
          <Link
            href={battleHref}
            className="mt-6 flex w-full max-w-[min(100%,340px)] items-center justify-center rounded-full border-2 border-black/20 bg-[#CCFF00] px-6 py-3.5 text-center text-base font-black text-black shadow-[4px_4px_0_#001A99] transition-transform hover:scale-[1.02] hover:shadow-[3px_3px_0_#001A99] active:scale-[0.98] md:text-lg"
            style={{ fontFamily: heroFontFamily }}
          >
            대결하러가기
          </Link>
        ) : null}
      </div>
    </div>
  );
}
