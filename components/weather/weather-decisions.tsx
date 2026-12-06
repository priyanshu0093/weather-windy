"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Sparkles, CheckCircle2 } from "lucide-react";
import { WeatherRecommendation } from "@/types/weather";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { itemFadeUp } from "@/lib/animations";
import { cn } from "@/lib/utils";
import { useWeatherStore } from "@/hooks/use-weather-store";
import { getTranslations } from "@/lib/i18n";

interface WeatherDecisionsProps {
  recommendations: WeatherRecommendation[];
}

export function WeatherDecisions({
  recommendations,
}: WeatherDecisionsProps) {
  const { language } = useWeatherStore();
  const t = getTranslations(language);

  if (!recommendations || recommendations.length === 0) return null;

  const statusStyles = {
    optimal: {
      badgeVariant: "success" as const,
      border: "border-emerald-500/30",
      accent: "text-emerald-500",
      bgGlow: "bg-emerald-500/5",
    },
    moderate: {
      badgeVariant: "default" as const,
      border: "border-sky-500/30",
      accent: "text-sky-500",
      bgGlow: "bg-sky-500/5",
    },
    caution: {
      badgeVariant: "warning" as const,
      border: "border-amber-500/30",
      accent: "text-amber-500",
      bgGlow: "bg-amber-500/5",
    },
    critical: {
      badgeVariant: "destructive" as const,
      border: "border-rose-500/30",
      accent: "text-rose-500",
      bgGlow: "bg-rose-500/5",
    },
  };

  return (
    <motion.section variants={itemFadeUp} className="w-full space-y-3">
      <div className="flex items-center gap-2 px-1">
        <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
          <Sparkles className="w-4 h-4" />
        </div>
        <h2 className="text-sm sm:text-base font-semibold tracking-tight text-foreground">
          {t.advisories}
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {recommendations.slice(0, 2).map((rec) => {
          const style = statusStyles[rec.status] || statusStyles.optimal;

          return (
            <Card
              key={rec.id}
              variant="glass"
              className={cn(
                "p-5 flex flex-col justify-between border transition-all duration-200",
                style.border,
                style.bgGlow
              )}
            >
              <div>
                <div className="flex items-center justify-between gap-2 pb-1">
                  <h3 className="text-base font-semibold text-foreground tracking-tight">
                    {rec.title}
                  </h3>
                  <Badge variant={style.badgeVariant} size="sm">
                    {rec.status.toUpperCase()}
                  </Badge>
                </div>

                <p className="text-xs sm:text-sm text-foreground/85 leading-relaxed mt-1">
                  {rec.summary}
                </p>
              </div>

              {rec.actionItems && rec.actionItems.length > 0 && (
                <ul className="mt-3 pt-3 border-t border-border/30 space-y-1">
                  {rec.actionItems.slice(0, 2).map((item, idx) => (
                    <li
                      key={idx}
                      className="text-xs text-foreground/90 flex items-start gap-2"
                    >
                      <CheckCircle2
                        className={cn("w-3.5 h-3.5 mt-0.5 shrink-0", style.accent)}
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          );
        })}
      </div>
    </motion.section>
  );
}
