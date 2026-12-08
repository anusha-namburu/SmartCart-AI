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
        <span className="text-xs text-slate-500 dark:text-slate-400">
          Natural language + budget & dietary constraints
        </span>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          onGenerate();
        }}
        className="relative flex flex-col gap-2.5 sm:flex-row"
      >
        <div className="relative flex-1">
          <Sparkles className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-500" />
          <input
            type="text"
            value={prompt}
            onChange={(e) => onPromptChange(e.target.value)}
            placeholder='e.g. "Weekly vegetarian groceries for 2 under ₹2,500"'
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-3 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-950/60 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-emerald-500 dark:focus:bg-slate-950"
          />
        </div>
        <button
          type="submit"
          disabled={isGenerating || prompt.trim().length < 2}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-sm shadow-emerald-600/20 transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isGenerating ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Building Basket...
            </>
          ) : (
            <>
              Generate Smart Cart
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>

      {/* Preset Chips */}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">
          Try:
        </span>
        {PRESET_PROMPTS.map((preset) => (
          <button
            key={preset}
            type="button"
            disabled={isGenerating}
            onClick={() => {
              onPromptChange(preset);
              onGenerate(preset);
            }}
            className="rounded-lg border border-slate-200/90 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800 dark:border-slate-800 dark:bg-slate-800/70 dark:text-slate-300 dark:hover:border-emerald-700 dark:hover:bg-emerald-950/50 dark:hover:text-emerald-300"
          >
            {preset}
          </button>
        ))}
      </div>

      {/* Dietary Toggles + AI Summary */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3.5 dark:border-slate-800/80">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-xs font-medium text-slate-500 dark:text-slate-400">
            Dietary:
          </span>
          {DIETARY_OPTIONS.map((opt) => {
            const active = dietaryFilters.includes(opt.label);
            return (
              <button
                key={opt.label}
                type="button"
                onClick={() => onToggleDietaryFilter(opt.label)}
                className={cn(
                  "rounded-full px-3 py-1 text-xs font-semibold transition",
                  active
                    ? "bg-slate-900 text-white shadow-xs dark:bg-emerald-500 dark:text-slate-950"
                    : "border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300 dark:hover:bg-slate-800"
                )}
              >
                {opt.short}
              </button>
            );
          })}
        </div>

        {aiSummary && (
          <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
            {aiSummary}
          </p>
        )}
      </div>
    </section>
  );
}
