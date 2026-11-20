import type { MetadataRoute } from "next";

import { getAllSeasons } from "@/entities/dataset/registry";

const BASE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://standinghistory.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const seasonPages: MetadataRoute.Sitemap = getAllSeasons().map((s) => ({
    url: `${BASE_URL}/league/${s.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [
    {
      url: BASE_URL,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
    ...seasonPages,
  ];
}
