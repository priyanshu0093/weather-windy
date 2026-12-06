"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export interface SegmentedControlOption<T extends string = string> {
  value: T;
  label: string;
  icon?: React.ReactNode;
}

interface SegmentedControlProps<T extends string = string> {
  options: SegmentedControlOption<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
  layoutId?: string;
}

export function SegmentedControl<T extends string = string>({
  options,
  value,
  onChange,
  className,
  layoutId = "segmented-indicator",
}: SegmentedControlProps<T>) {
  return (
    <div
      role="tablist"
      className={cn(
        "glass-panel-subtle inline-flex items-center rounded-2xl p-1 relative",
        className
      )}
    >
      {options.map((option) => {
        const isSelected = option.value === value;
        return (
          <button
            key={option.value}
            role="tab"
            aria-selected={isSelected}
            onClick={() => onChange(option.value)}
            className={cn(
              "relative z-10 flex items-center justify-center gap-1.5 px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-colors select-none rounded-xl",
              isSelected
                ? "text-foreground font-semibold"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {isSelected && (
              <motion.div
                layoutId={layoutId}
                className="absolute inset-0 bg-background/80 dark:bg-slate-800/80 rounded-xl shadow-xs border border-white/20 dark:border-white/10"
                transition={{ type: "spring", stiffness: 450, damping: 35 }}
                style={{ zIndex: -1 }}
              />
            )}
            {option.icon && <span className="w-3.5 h-3.5">{option.icon}</span>}
            <span>{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
