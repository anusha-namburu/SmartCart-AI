"use client";

import { useState } from "react";
import {
  Bookmark,
  Check,
  Loader2,
  RotateCcw,
  Trash2,
  X,
} from "lucide-react";
import { SavedBasketDTO } from "@/lib/types";
import { formatINR } from "@/lib/utils";

interface SavedBasketsDrawerProps {
  open: boolean;
  baskets: SavedBasketDTO[];
  onClose: () => void;
  onSaveCurrent: (name: string) => Promise<void>;
  onLoadBasket: (basket: SavedBasketDTO) => void;
  onDeleteBasket: (id: string) => Promise<void>;
  canSaveCurrent: boolean;
  currentTotal: number;
}

export function SavedBasketsDrawer({
  open,
  baskets,
  onClose,
  onSaveCurrent,
  onLoadBasket,
  onDeleteBasket,
  canSaveCurrent,
  currentTotal,
}: SavedBasketsDrawerProps) {
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  if (!open) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim() || `Smart Basket (${new Date().toLocaleDateString()})`;
    setSaving(true);
    try {
      await onSaveCurrent(trimmed);
      setName("");
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2500);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-xs">
      <div className="flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Bookmark className="h-4 w-4 text-emerald-600" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Saved Baskets
            </h2>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {baskets.length}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close saved baskets drawer"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Save Current Form */}
          <form
            onSubmit={handleSave}
            className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/50"
          >
            <div className="flex items-center justify-between">
              <label
                htmlFor="save-basket-name"
                className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
              >
                Save Current Basket
              </label>
              <span className="font-mono text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                {formatINR(currentTotal)}
              </span>
            </div>
            <div className="mt-2.5 flex gap-2">
              <input
                id="save-basket-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Monthly Protein Restock"
                disabled={!canSaveCurrent || saving}
                className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              <button
                type="submit"
                disabled={!canSaveCurrent || saving}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
              >
                {saving ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : savedNotice ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    Saved
                  </>
                ) : (
                  "Save"
                )}
              </button>
            </div>
            {!canSaveCurrent && (
              <p className="mt-1.5 text-[11px] text-slate-400">
                Add at least one item to save your basket.
              </p>
            )}
          </form>

          {/* List of Saved Baskets */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Persisted in SQLite
            </h3>

            {baskets.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-400 dark:border-slate-800">
                No saved baskets yet. Save your current cart above to access it
                anytime.
              </p>
            ) : (
              baskets.map((b) => (
                <div
                  key={b.id}
                  className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-950/60"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h4 className="truncate text-sm font-bold text-slate-900 dark:text-white">
                        {b.name}
                      </h4>
                      {b.prompt && (
                        <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                          “{b.prompt}”
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteBasket(b.id)}
                      aria-label={`Delete ${b.name}`}
                      className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 dark:text-slate-300">
                    <span>
                      Total:{" "}
                      <strong className="font-mono text-slate-900 dark:text-white">
                        {formatINR(b.totalCost)}
                      </strong>
                    </span>
                    <span>•</span>
                    <span>
                      Budget:{" "}
                      <span className="font-mono">{formatINR(b.budget)}</span>
                    </span>
                    {b.totalSaved > 0 && (
                      <>
                        <span>•</span>
                        <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                          Saved {formatINR(b.totalSaved)}
                        </span>
                      </>
                    )}
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 dark:border-slate-800">
                    <span className="text-[11px] text-slate-400">
                      {b.items.reduce((s, i) => s + i.quantity, 0)} items •{" "}
                      {new Date(b.createdAt).toLocaleDateString("en-IN", {
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        onLoadBasket(b);
                        onClose();
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-600 dark:bg-emerald-600 dark:hover:bg-emerald-700"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Load Basket
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
