"use client";

import { whenRendered } from "@/utils/scroll.util";
import { useEffect } from "react";

export function useLandOnHashSection(sectionIds: readonly string[]) {
  const sectionKey = sectionIds.join(" ");

  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (id === "" || !sectionKey.split(" ").includes(id)) return;
    return whenRendered(
      () => document.getElementById(id),
      (section) => section.scrollIntoView({ behavior: "instant" }),
    );
  }, [sectionKey]);
}
