"use client";

import { useEffect, useState } from "react";
import { getSemanticStatus, loadSemantic, onSemanticStatus, type SemanticStatus } from "@/lib/ai/semantic";

/** Subscribe to the on-device model's status; pass `load` to start downloading it (idempotent). */
export function useSemanticStatus(load = false): SemanticStatus {
  const [status, setStatus] = useState<SemanticStatus>("idle");
  useEffect(() => {
    setStatus(getSemanticStatus());
    return onSemanticStatus(setStatus);
  }, []);
  useEffect(() => {
    if (!load) return;
    // Give the page a moment to settle before pulling ~25 MB of model files
    const t = window.setTimeout(() => void loadSemantic(), 400);
    return () => clearTimeout(t);
  }, [load]);
  return status;
}
