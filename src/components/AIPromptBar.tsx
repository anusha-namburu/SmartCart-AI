"use client";

import { ArrowRight, Loader2, Sparkles, Wand2 } from "lucide-react";
import { DietaryFilter } from "@/lib/types";
import { cn } from "@/lib/utils";

const PRESET_PROMPTS = [
  "Weekly vegetarian groceries for 2 under ₹2,500",
  "High-protein gym meal prep for 5 days",
  "Family breakfast & pantry restock under ₹1,800",
  "Italian pasta night & organic salad under ₹1,200",
];

const DIETARY_OPTIONS: Array<{ label: DietaryFilter; short: string }> = [
  { label: "Vegetarian Only", short: "Vegetarian Only" },
  { label: "High Protein", short: "High Protein" },
  { label: "Organic Preferred", short: "Organic Preferred" },
  { label: "Vegan", short: "Vegan" },
  { label: "Gluten-Free", short: "Gluten-Free" },
];

interface AIPromptBarProps {
  prompt: string;
  onPromptChange: (val: string) => void;
  onGenerate: (customPrompt?: string) => void;
  isGenerating: boolean;
  aiSummary: string | null;
  dietaryFilters: DietaryFilter[];
  onToggleDietaryFilter: (filter: DietaryFilter) => void;
}

export function AIPromptBar({
  prompt,
  onPromptChange,
  onGenerate,
  isGenerating,
  aiSummary,
  dietaryFilters,
  onToggleDietaryFilter,
}: AIPromptBarProps) {
  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/90 sm:p-6">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
            <Wand2 className="h-3.5 w-3.5" />
          </span>
          <h1 className="text-sm font-semibold text-slate-900 dark:text-white sm:text-base">
            Describe what you need — AI builds & prices your basket
          </h1>
        </div>
