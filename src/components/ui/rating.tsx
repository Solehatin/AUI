"use client";

import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export function Rating({
  value,
  onChange,
  label,
  size = "md",
}: {
  value: number;
  onChange: (value: number) => void;
  label?: string;
  size?: "sm" | "md";
}) {
  return (
    <div className="flex items-center gap-1" role="radiogroup" aria-label={label ?? "Rating"}>
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          role="radio"
          aria-checked={value === star}
          aria-label={`${star} dari 5`}
          onClick={() => onChange(star)}
          className={cn(
            "rounded-md p-0.5 transition hover:scale-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-600",
            size === "sm" ? "h-5 w-5" : "h-7 w-7",
          )}
        >
          <Star
            className={cn(
              "h-full w-full",
              star <= value ? "fill-amber-400 text-amber-400" : "fill-transparent text-slate-300",
            )}
          />
        </button>
      ))}
    </div>
  );
}
