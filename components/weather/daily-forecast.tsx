"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Calendar, Droplets } from "lucide-react";
import { DailyForecast as DailyForecastType } from "@/types/weather";
import { WeatherIcon } from "./weather-icon";
import { Card } from "@/components/ui/card";
import { useWeatherStore } from "@/hooks/use-weather-store";
import { getTranslations } from "@/lib/i18n";
import { convertTemp } from "@/lib/api/weather";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { scrollRevealVariants, scrollViewport } from "@/lib/animations";
import { cn } from "@/lib/utils";

interface DailyForecastProps {
  daily: DailyForecastType[];
}

export function DailyForecast({ daily }: DailyForecastProps) {
  const { tempUnit, language } = useWeatherStore();
  const shouldReduceMotion = useReducedMotion();
  const t = getTranslations(language);
  const isFahrenheit = tempUnit === "fahrenheit";

  if (!daily || daily.length === 0) return null;

  // Find absolute minimum and maximum across the week for relative temperature scale
  const allMins = daily.map((d) => convertTemp(d.minTemp, isFahrenheit));
  const allMaxs = daily.map((d) => convertTemp(d.maxTemp, isFahrenheit));
  const weekMin = Math.min(...allMins);
  const weekMax = Math.max(...allMaxs);
  const tempSpread = Math.max(weekMax - weekMin, 1);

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
          <Calendar className="w-4 h-4" />
        </div>
        <h2 className="text-sm sm:text-base font-semibold tracking-tight text-foreground">
          {t.sevenDayForecast}
        </h2>
      </div>

      {/* Seven-day forecast list glass card */}
      <Card variant="glass" className="p-3 sm:p-6 space-y-1.5 sm:space-y-2">
        {daily.slice(0, 7).map((day, idx) => {
          const isToday = idx === 0;
          const minT = convertTemp(day.minTemp, isFahrenheit);
          const maxT = convertTemp(day.maxTemp, isFahrenheit);

          // Calculate percentage offsets for Apple-style temperature bar
          const leftPercent = Math.max(0, ((minT - weekMin) / tempSpread) * 100);
          const rightPercent = Math.max(
            leftPercent + 10,
            ((maxT - weekMin) / tempSpread) * 100
          );

          return (
            <div
              key={day.date}
              className={cn(
                "flex items-center justify-between gap-2 py-2.5 px-2.5 sm:px-3 rounded-2xl transition-colors select-none",
                isToday
                  ? "bg-primary/10 border border-primary/20"
                  : "hover:bg-foreground/5"
              )}
            >
              {/* Day Name */}
              <div className="w-12 sm:w-28 text-left shrink-0">
                <span
                  className={cn(
                    "text-xs sm:text-sm font-medium tracking-tight",
                    isToday ? "font-bold text-primary" : "text-foreground"
                  )}
                >
                  {isToday ? t.today : day.dayOfWeek}
                </span>
              </div>

              {/* Weather Condition Icon & Rain Chance */}
              <div className="flex items-center gap-1.5 sm:gap-2 w-16 sm:w-36 shrink-0">
                <WeatherIcon condition={day.condition} size={20} animated />
                <div className="flex flex-col">
                  <span className="hidden sm:inline text-xs text-foreground/90 font-medium truncate max-w-[100px]">
                    {day.conditionLabel}
                  </span>
                  {day.precipitationProbability > 0 && (
                    <span className="inline-flex items-center gap-0.5 text-[10px] text-sky-500 font-semibold tabular-nums">
                      <Droplets className="w-2.5 h-2.5" />
                      {day.precipitationProbability}%
                    </span>
                  )}
                </div>
              </div>

              {/* Temperature Bar & Min / Max displays */}
              <div className="flex-1 max-w-xs flex items-center gap-2 sm:gap-3">
                <span className="text-xs text-muted-foreground w-6 sm:w-7 text-right tabular-nums">
                  {minT}°
                </span>

                {/* Visual Temperature gradient track */}
                <div className="relative flex-1 h-1.5 bg-foreground/10 rounded-full overflow-hidden">
                  <div
                    className="absolute h-full rounded-full bg-gradient-to-r from-sky-400 via-amber-400 to-rose-400 opacity-80"
                    style={{
                      left: `${leftPercent}%`,
                      width: `${Math.max(rightPercent - leftPercent, 8)}%`,
                    }}
                  />
                </div>

                <span className="text-xs font-semibold text-foreground w-7 text-left tabular-nums">
                  {maxT}°
                </span>
              </div>
            </div>
          );
        })}
      </Card>
    </motion.section>
  );
}
