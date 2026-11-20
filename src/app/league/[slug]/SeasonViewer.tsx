"use client";

import { useCallback, useEffect, useMemo, useSyncExternalStore } from "react";

import { MatchweekFixtures } from "@/entities/matchweek-fixtures";
import { MatchweekPicker } from "@/entities/matchweek-picker";
import { StandingTable } from "@/entities/standing-table";
import {
  computeStandings,
  getMatchesForMatchweek,
  type MatchRow,
} from "@/shared/lib/standings";
import { MatchweekAutoplay } from "./MatchweekAutoplay";
import { MatchweekKeyboardNav } from "./MatchweekKeyboardNav";

const AUTOPLAY_PARAM = "autoplay";

export interface SeasonViewerProps {
  slug: string;
  label: string;
  matches: MatchRow[];
  matchweekDates: string[];
}

interface ViewState {
  week: number;
  autoplay: boolean;
}

const LOCATION_CHANGE_EVENT = "season-viewer:locationchange";

function subscribeToLocation(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  window.addEventListener(LOCATION_CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("popstate", onChange);
    window.removeEventListener(LOCATION_CHANGE_EVENT, onChange);
  };
}

const getLocationSnapshot = () =>
  window.location.pathname + window.location.search;

// The server renders the final matchweek; the requested week only exists in
// the browser URL (week URLs are rewritten to the static season page).
const getServerLocationSnapshot = () => "";

function parseView(location: string, maxWeek: number): ViewState {
  const url = new URL(location || "/", "http://local");
  const match = url.pathname.match(/\/matchweek\/(\d+)\/?$/);
  const n = match ? parseInt(match[1], 10) : NaN;
  const week = n >= 1 && n <= maxWeek ? n : maxWeek;
  return { week, autoplay: url.searchParams.get(AUTOPLAY_PARAM) === "1" };
}

export function SeasonViewer({
  slug,
  label,
  matches,
  matchweekDates,
}: SeasonViewerProps) {
  const minWeek = 1;
  const maxWeek = matchweekDates.length;
  const basePath = `/league/${slug}`;
  const weeks = useMemo(
    () => matchweekDates.map((_, i) => i + 1),
    [matchweekDates]
  );

  const location = useSyncExternalStore(
    subscribeToLocation,
    getLocationSnapshot,
    getServerLocationSnapshot
  );
  const { week, autoplay } = parseView(location, maxWeek);

  useEffect(() => {
    if (!location) return;
    document.title = `${label} – Matchweek ${week} | Standing History`;
  }, [label, week, location]);

  const navigate = useCallback(
    (next: ViewState, mode: "push" | "replace") => {
      const url = `${basePath}/matchweek/${next.week}${next.autoplay ? `?${AUTOPLAY_PARAM}=1` : ""}`;
      if (mode === "push") window.history.pushState(null, "", url);
      else window.history.replaceState(null, "", url);
      window.dispatchEvent(new Event(LOCATION_CHANGE_EVENT));
    },
    [basePath]
  );

  const goToWeek = useCallback(
    (w: number) => navigate({ week: w, autoplay: false }, "push"),
    [navigate]
  );

  const advanceAutoplay = useCallback(
    () =>
      navigate(
        { week: week >= maxWeek ? minWeek : week + 1, autoplay: true },
        "replace"
      ),
    [navigate, week, maxWeek]
  );

  const setAutoplay = useCallback(
    (playing: boolean) => navigate({ week, autoplay: playing }, "replace"),
    [navigate, week]
  );

  const rows = useMemo(
    () => computeStandings(matches, matchweekDates, week),
    [matches, matchweekDates, week]
  );
  const fixtureMatches = useMemo(
    () => getMatchesForMatchweek(matches, matchweekDates, week),
    [matches, matchweekDates, week]
  );

  return (
    <main className="container mx-auto max-w-4xl px-4 py-8 space-y-6">
      <MatchweekKeyboardNav
        week={week}
        minWeek={minWeek}
        maxWeek={maxWeek}
        onWeekChange={goToWeek}
      />
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-1">
            League standings
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {label}
          </h1>
        </div>
        <div className="flex items-center gap-1">
          <MatchweekAutoplay
            isPlaying={autoplay}
            onPlayingChange={setAutoplay}
            onAdvance={advanceAutoplay}
          />
          <MatchweekPicker
            weeks={weeks}
            value={week}
            onValueChange={(w) => w !== null && goToWeek(w)}
            placeholder="Select matchweek"
          />
        </div>
      </div>
      <div className="rounded-xl border border-border/60 bg-card overflow-hidden shadow-sm">
        <StandingTable
          caption={`Standings after Matchweek ${week} of ${maxWeek}`}
          rows={rows}
        />
      </div>
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-1">
          Matchweek {week} results
        </p>
        <MatchweekFixtures
          matches={fixtureMatches}
          caption={`Fixtures and results for Matchweek ${week}`}
        />
      </div>
    </main>
  );
}
