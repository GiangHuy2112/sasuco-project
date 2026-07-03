"use client";

import { useEffect } from "react";
import { useSasucoStore } from "@/stores/sasuco.store";

const refreshIntervalMs = 60 * 60 * 1000;

export function CourseStatusAutoUpdater() {
  const refreshCourseStatuses = useSasucoStore((state) => state.refreshCourseStatuses);

  useEffect(() => {
    refreshCourseStatuses();

    const intervalId = window.setInterval(() => {
      refreshCourseStatuses();
    }, refreshIntervalMs);

    return () => window.clearInterval(intervalId);
  }, [refreshCourseStatuses]);

  return null;
}
