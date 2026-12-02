"use client";

import { useSyncExternalStore } from "react";
import {
  getServerAchievements,
  readAchievements,
  subscribeAchievements,
} from "@/lib/achievements";

// Progresso das conquistas: { unlocked: { id: timestamp }, sections, projects }.
export function useAchievements() {
  return useSyncExternalStore(
    subscribeAchievements,
    readAchievements,
    getServerAchievements
  );
}
