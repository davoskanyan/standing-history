import type { Metadata } from "next";
import { notFound } from "next/navigation";

import {
  getAllSeasons,
  getSeason,
  loadSeasonData,
} from "@/entities/dataset/registry";
import { SeasonViewer } from "./SeasonViewer";

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllSeasons().map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const season = getSeason(slug);
  if (!season) return {};

  const title = `${season.label} standings`;
  const description = `${season.label} league table and results for every matchweek. Replay all ${season.matchweekCount} matchweeks with points, wins, draws, losses, goal difference, and recent form.`;
  const url = `/league/${slug}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function SeasonPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const season = getSeason(slug);
  if (!season) notFound();

  const { matches, matchweekDates } = await loadSeasonData(slug);

  return (
    <SeasonViewer
      slug={slug}
      label={season.label}
      matches={matches}
      matchweekDates={matchweekDates}
    />
  );
}
