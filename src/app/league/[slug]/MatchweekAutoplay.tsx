"use client";

import { PauseIcon, PlayIcon } from "lucide-react";
import { useEffect } from "react";

import { Button } from "@/shared/ui";

const AUTOPLAY_INTERVAL_MS = 2000;

export interface MatchweekAutoplayProps {
  isPlaying: boolean;
  onPlayingChange: (playing: boolean) => void;
  onAdvance: () => void;
}

export function MatchweekAutoplay({
  isPlaying,
  onPlayingChange,
  onAdvance,
}: MatchweekAutoplayProps) {
  useEffect(() => {
    if (!isPlaying) return;
    const id = setTimeout(onAdvance, AUTOPLAY_INTERVAL_MS);
    return () => clearTimeout(id);
  }, [isPlaying, onAdvance]);

  return (
    <Button
      type="button"
      variant="outline"
      size="icon-sm"
      className="hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent dark:hover:text-accent-foreground"
      onClick={() => onPlayingChange(!isPlaying)}
      aria-label={isPlaying ? "Pause autoplay" : "Autoplay through matchweeks"}
      title={
        isPlaying
          ? "Pause autoplay"
          : "Automatically advance through matchweeks every 2 seconds"
      }
    >
      {isPlaying ? (
        <PauseIcon className="size-4" aria-hidden />
      ) : (
        <PlayIcon className="size-4" aria-hidden />
      )}
    </Button>
  );
}
