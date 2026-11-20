"use client";

import { Analytics } from "@vercel/analytics/next";

export function SiteAnalytics() {
  return (
    <Analytics
      // Autoplay changes the URL every 2s; counting those would burn through
      // the Web Analytics event quota.
      beforeSend={(event) =>
        new URL(event.url).searchParams.get("autoplay") === "1" ? null : event
      }
    />
  );
}
