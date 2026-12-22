import type { MetadataRoute } from "next";

import { getSiteUrl } from "@/lib/utils/siteUrl";
import { STADIUMS } from "@/lib/utils/stadiums";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = getSiteUrl();

  return [
    {
      url: `${base}/home`,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${base}/standings`,
      changeFrequency: "daily",
      priority: 0.8,
    },
    {
      url: `${base}/board`,
      changeFrequency: "hourly",
      priority: 0.9,
    },
    {
      url: `${base}/stadium`,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    },
    ...STADIUMS.map((stadium) => ({
      url: `${base}/stadium/${stadium.id}`,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
    { url: `${base}/terms`, changeFrequency: "yearly" as const, priority: 0.2 },
    { url: `${base}/privacy`, changeFrequency: "yearly" as const, priority: 0.2 },
    {
      url: `${base}/meeting`,
      changeFrequency: "daily",
      priority: 0.7,
    },
  ];
}
