"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, ChevronDown, ShieldAlert, Clock, Info, X } from "lucide-react";
import { WeatherAlert } from "@/types/weather";
import { cn } from "@/lib/utils";

interface WeatherAlertBannerProps {
  alert: WeatherAlert;
  onDismiss?: (id: string) => void;
  className?: string;
}

export function WeatherAlertBanner({
  alert,
  onDismiss,
  className,
}: WeatherAlertBannerProps) {
  const [isExpanded, setIsExpanded] = React.useState(false);

  const severityConfigs = {
    warning: {
      border: "border-rose-500/40 dark:border-rose-500/30",
      bg: "bg-rose-500/10 dark:bg-rose-950/30",
      badge: "bg-rose-500 text-white",
      icon: "text-rose-500",
      label: "Warning",
    },
    watch: {
      border: "border-amber-500/40 dark:border-amber-500/30",
      bg: "bg-amber-500/10 dark:bg-amber-950/30",
      badge: "bg-amber-500 text-white",
      icon: "text-amber-500",
      label: "Watch",
    },
    advisory: {
      border: "border-sky-500/40 dark:border-sky-500/30",
      bg: "bg-sky-500/10 dark:bg-sky-950/30",
      badge: "bg-sky-500 text-white",
      icon: "text-sky-500",
      label: "Advisory",
    },
    special: {
      border: "border-purple-500/40 dark:border-purple-500/30",
      bg: "bg-purple-500/10 dark:bg-purple-950/30",
      badge: "bg-purple-500 text-white",
      icon: "text-purple-500",
      label: "Special Statement",
    },
  };

  const config = severityConfigs[alert.severity] || severityConfigs.advisory;

  return (
    <div
      className={cn(
        "rounded-2xl border backdrop-blur-xl transition-all overflow-hidden shadow-sm",
        config.bg,
        config.border,
        className
      )}
    >
      <div className="p-4 sm:p-5 flex items-start sm:items-center justify-between gap-3">
        <div
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex items-start sm:items-center gap-3 cursor-pointer select-none flex-1"
        >
          <div className={cn("p-2 rounded-xl bg-background/60 shadow-xs", config.icon)}>
            <AlertTriangle className="w-5 h-5" />
          </div>

          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider", config.badge)}>
                {config.label}
              </span>
              <h4 className="font-semibold text-sm sm:text-base text-foreground">
                {alert.event}
              </h4>
            </div>

            <p className="text-xs sm:text-sm text-muted-foreground line-clamp-1">
              {alert.headline}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden sm:flex items-center gap-1 text-xs text-muted-foreground bg-background/50 px-2.5 py-1 rounded-lg">
            <Clock className="w-3.5 h-3.5" />
            <span>Expires {alert.expires}</span>
          </div>

          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-muted-foreground hover:text-foreground p-1 rounded-lg"
            aria-label="Expand alert"
          >
            <motion.div
              animate={{ rotate: isExpanded ? 180 : 0 }}
              transition={{ duration: 0.2 }}
            >
              <ChevronDown className="w-4 h-4" />
            </motion.div>
          </button>

          {onDismiss && (
            <button
              onClick={() => onDismiss(alert.id)}
              className="p-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-foreground/5"
              aria-label="Dismiss alert"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="border-t border-foreground/10 px-4 sm:px-5 py-4 space-y-3 bg-background/40"
          >
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1 mb-1">
                <Info className="w-3.5 h-3.5" /> Issuing Details
              </span>
              <p className="text-xs sm:text-sm text-foreground/90 leading-relaxed whitespace-pre-line">
                {alert.description}
              </p>
            </div>

            {alert.instruction && (
              <div className="rounded-xl p-3 bg-foreground/5 border border-foreground/10">
                <span className="text-xs font-semibold uppercase tracking-wider text-foreground flex items-center gap-1.5 mb-1">
                  <ShieldAlert className="w-3.5 h-3.5 text-primary" /> Actionable Safety Guidance
                </span>
                <p className="text-xs sm:text-sm font-medium text-foreground leading-relaxed">
                  {alert.instruction}
                </p>
              </div>
            )}

            <div className="flex items-center justify-between pt-1 text-[11px] text-muted-foreground border-t border-foreground/5">
              <span>Source: {alert.senderName}</span>
              <span>Region: {alert.areaDesc}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
