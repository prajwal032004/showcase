"use client";

import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { openChat } from "./ChatLauncher";

export function EstimateButton({ label = "Plan it with AI", variant = "secondary" as const }: { label?: string; variant?: "secondary" | "light" }) {
  return (
    <Button size="lg" variant={variant} onClick={() => openChat("Plan my project")} iconNode={<Sparkles className="size-4" aria-hidden />}>
      {label}
    </Button>
  );
}
