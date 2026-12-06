"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Wind } from "lucide-react";
import { AirQuality } from "@/types/weather";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { scrollRevealVariants, scrollViewport } from "@/lib/animations";
import { cn } from "@/lib/utils";
import { useWeatherStore } from "@/hooks/use-weather-store";
import { getTranslations } from "@/lib/i18n";

interface AirQualitySectionProps {
  airQuality?: AirQuality;
}

function getAqiAdvice(aqi: number): string {
  if (aqi <= 50) return "Air quality is clean and safe for all outdoor activities.";
  if (aqi <= 100) return "Acceptable air quality; unusually sensitive people should pace heavy outdoor exertion.";
  if (aqi <= 150) return "Sensitive groups should limit prolonged outdoor exertion and consider a KN95 mask outdoors.";
  if (aqi <= 200) return "Unhealthy air. Reduce outdoor activity and use indoor HEPA air filtration if available.";
  return "Very unhealthy air. Stay indoors with windows closed and run air filtration.";
}

function getAqiBadgeVariant(category: AirQuality["category"]): "success" | "default" | "warning" | "destructive" {
  switch (category) {
    case "Good":
      return "success";
    case "Moderate":
      return "default";
    case "Unhealthy for Sensitive Groups":
      return "warning";
    default:
      return "destructive";
  }
}

export function AirQualitySection({ airQuality }: AirQualitySectionProps) {
  const { language } = useWeatherStore();
  const shouldReduceMotion = useReducedMotion();
  const t = getTranslations(language);

  if (!airQuality) {
    return (
      <motion.section
        variants={scrollRevealVariants}
        initial={shouldReduceMotion ? false : "hidden"}
        whileInView="visible"
        viewport={scrollViewport}
        className="w-full space-y-3"
      >
        <div className="flex items-center gap-2 px-1">
          <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
            <Wind className="w-4 h-4" />
          </div>
          <h2 className="text-sm sm:text-base font-semibold tracking-tight text-foreground">
            {t.airQuality}
          </h2>
        </div>

        <Card variant="glass" className="p-5">
          <p className="text-xs sm:text-sm text-muted-foreground">
            {t.aqiUnavailable}
          </p>
        </Card>
      </motion.section>
    );
  }

  // Map AQI 0–300+ onto a 0–100% single-line bar
  const markerPercent = Math.min(Math.max((airQuality.aqi / 300) * 100, 2), 98);

  return (
    <motion.section
      variants={scrollRevealVariants}
      initial={shouldReduceMotion ? false : "hidden"}
      whileInView="visible"
      viewport={scrollViewport}
      className="w-full space-y-3"
    >
      <div className="flex items-center gap-2 px-1">
        <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
          <Wind className="w-4 h-4" />
        </div>
        <h2 className="text-sm sm:text-base font-semibold tracking-tight text-foreground">
          {t.airQuality}
        </h2>
      </div>

      <Card variant="glass" className="p-5 sm:p-6 space-y-5">
        {/* Top Row: Current AQI + Status Badge */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-baseline gap-2.5">
            <span className="text-3xl sm:text-4xl font-semibold tracking-tight tabular-nums text-foreground">
              {airQuality.aqi}
            </span>
            <span className="text-xs sm:text-sm font-medium text-muted-foreground">
              US AQI
            </span>
          </div>

          <Badge variant={getAqiBadgeVariant(airQuality.category)} size="lg">
            {airQuality.category}
          </Badge>
        </div>

        {/* Single-line Good -> Current AQI -> Bad scale */}
        <div className="space-y-2.5">
          <div className="relative h-2.5 w-full rounded-full bg-gradient-to-r from-emerald-500 via-amber-400 via-60% to-rose-600">
            <div
              className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-white dark:bg-slate-950 border-2 border-foreground shadow-md transition-all duration-500"
              style={{ left: `${markerPercent}%` }}
              aria-label={`Current AQI ${airQuality.aqi}`}
            />
          </div>

          <div className="flex items-center justify-between text-xs font-medium">
            <span className="text-emerald-600 dark:text-emerald-400">{t.aqiGood}</span>
            <span className="text-foreground font-semibold tabular-nums">
              {t.aqiCurrent}: {airQuality.aqi}
            </span>
            <span className="text-rose-600 dark:text-rose-400">{t.aqiBad}</span>
          </div>
        </div>

        {/* Simple explanation + key pollutant */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-3 border-t border-border/30 text-xs sm:text-sm text-foreground/85">
          <p>{getAqiAdvice(airQuality.aqi)}</p>
          <span
            className={cn(
              "text-xs font-medium text-muted-foreground shrink-0 tabular-nums"
            )}
          >
            PM2.5: {airQuality.pm25} µg/m³ • PM10: {airQuality.pm10} µg/m³
          </span>
        </div>
      </Card>
    </motion.section>
  );
}
