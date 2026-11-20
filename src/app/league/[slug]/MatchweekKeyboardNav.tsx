"use client";

import { useEffect } from "react";

export interface MatchweekKeyboardNavProps {
  week: number;
  minWeek: number;
  maxWeek: number;
  onWeekChange: (week: number) => void;
}

function isTypingElement(el: EventTarget | null): boolean {
  if (!el || !(el instanceof HTMLElement)) return false;
  const tag = el.tagName.toLowerCase();
  if (tag === "input" || tag === "textarea") return true;
  if (el.isContentEditable) return true;
  return false;
}

export function MatchweekKeyboardNav({
  week,
  minWeek,
  maxWeek,
  onWeekChange,
}: MatchweekKeyboardNavProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isTypingElement(e.target)) return;

      if (e.key === "ArrowLeft" && week > minWeek) {
        e.preventDefault();
        onWeekChange(week - 1);
      } else if (e.key === "ArrowRight" && week < maxWeek) {
        e.preventDefault();
        onWeekChange(week + 1);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [week, minWeek, maxWeek, onWeekChange]);

  return null;
}
