"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { itemFadeUp } from "@/lib/animations";

export interface WeatherMetricTileProps {
  title: string;
  icon: React.ReactNode;
  value: string | number;
  unit?: string;
  subtitle?: string;
  statusBadge?: {
    text: string;
    variant?: "default" | "success" | "warning" | "destructive" | "neutral";
  };
  progressValue?: number; // 0 to 100 percentage
  progressColor?: string;
  className?: string;
}

export function WeatherMetricTile({
  title,
  icon,
  value,
  unit,
  subtitle,
  statusBadge,
  progressValue,
  progressColor = "bg-primary",
  className,
}: WeatherMetricTileProps) {
  const badgeVariantStyles = {
    default: "text-primary bg-primary/10 border-primary/20",
    success: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
    warning: "text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/20",
    destructive: "text-rose-600 dark:text-rose-400 bg-rose-500/10 border-rose-500/20",
    neutral: "text-muted-foreground bg-foreground/5 border-foreground/10",
  };

  return (
    <motion.div variants={itemFadeUp} className="h-full">
      <Card
        variant="interactive"
        className={cn(
          "flex flex-col justify-between p-3.5 sm:p-5 h-full min-h-[132px] sm:min-h-[145px] group select-none",
          className
        )}
      >
        {/* Header row */}
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <div className="flex items-center gap-1.5 sm:gap-2 text-muted-foreground text-[10px] sm:text-xs font-semibold uppercase tracking-wider min-w-0">
            <span className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-foreground/80 shrink-0 inline-flex items-center justify-center [&>svg]:w-full [&>svg]:h-full">
              {icon}
            </span>
            <span className="truncate">{title}</span>
          </div>

          {statusBadge && (
            <span
              className={cn(
                "text-[10px] sm:text-[11px] font-medium px-2 py-0.5 rounded-full border backdrop-blur-xs shrink-0",
                badgeVariantStyles[statusBadge.variant || "neutral"]
              )}
            >
              {statusBadge.text}
            </span>
          )}
        </div>

        {/* Value row */}
        <div className="my-2">
          <div className="flex items-baseline gap-1">
            <span className="text-2xl sm:text-3xl font-semibold tracking-tight tabular-nums text-foreground">
              {value}
            </span>
            {unit && (
              <span className="text-sm font-medium text-muted-foreground">
                {unit}
              </span>
            )}
          </div>

          {/* Optional progress indicator */}
          {typeof progressValue === "number" && (
            <div className="w-full bg-foreground/10 rounded-full h-1.5 mt-2.5 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(Math.max(progressValue, 0), 100)}%` }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className={cn("h-full rounded-full", progressColor)}
              />
            </div>
          )}
        </div>

        {/* Subtitle / context description */}
        {subtitle && (
          <p className="text-xs text-muted-foreground line-clamp-1 mt-auto pt-1 font-normal">
            {subtitle}
          </p>
        )}
      </Card>
    </motion.div>
  );
}
