import { BattleExperience } from "@/components/battle-experience";
import { fetchBattleScenarioBundle } from "@/lib/supabase/battle-scenario";

type Props = {
  searchParams: Promise<{ industry?: string }>;
};

export default async function BattlePage({ searchParams }: Props) {
  const { industry: raw } = await searchParams;
  const industry = raw?.trim() ? decodeURIComponent(raw.trim()) : "";

  const { data, error } = industry
    ? await fetchBattleScenarioBundle(industry)
    : { data: null, error: null };

  return (
    <BattleExperience
      industryParam={industry}
      bundle={data}
      supabaseError={error}
    />
  );
}
