# Matchweeks are computed in the browser, not per URL on the server

Each Season is one statically generated page that ships its results to the browser; Standings and Fixtures for any Matchweek are computed client-side, and `/league/:slug/matchweek/:week` is a rewrite onto that same page. Rendering one page per Matchweek on demand (~5,000 URLs, each loading the full dataset, crawled via the sitemap) exhausted the Vercel Hobby plan's usage limits.

## Consequences

- Only one URL per Season is in the sitemap and set as canonical; individual Matchweeks are not separately indexable, and link previews show the Season, not the Matchweek.
- Week switching uses `history.pushState` (autoplay uses `replaceState`), so it never contacts the server. Don't reintroduce `router.push` to week URLs or server-side reading of the week param.
- Autoplay page views are excluded from Vercel Analytics to protect its event quota.
