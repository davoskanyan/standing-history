import fs from "node:fs/promises";
import path from "node:path";

import type { MatchRow } from "@/shared/lib/standings";

import { seasons } from "./registry.generated";

export interface SeasonSummary {
  slug: string;
  label: string;
  matchweekCount: number;
}

export interface SeasonData {
  matchweekDates: string[];
  matches: MatchRow[];
}

const SEASONS_DIR = path.join(process.cwd(), "src/entities/dataset/seasons");

export function getSeason(slug: string): SeasonSummary | undefined {
  return seasons.find((s) => s.slug === slug);
}

export function getAllSeasons(): SeasonSummary[] {
  return seasons;
}

export async function loadSeasonData(slug: string): Promise<SeasonData> {
  const file = await fs.readFile(
    path.join(SEASONS_DIR, `${slug}.json`),
    "utf8"
  );
  return JSON.parse(file) as SeasonData;
}
