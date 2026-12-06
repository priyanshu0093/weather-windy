"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Clock, Droplets } from "lucide-react";
import { HourlyForecast as HourlyForecastType } from "@/types/weather";
import { WeatherIcon } from "./weather-icon";
import { Card } from "@/components/ui/card";
import { useWeatherStore } from "@/hooks/use-weather-store";
import { getTranslations } from "@/lib/i18n";
import { convertTemp } from "@/lib/api/weather";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { scrollRevealVariants, scrollViewport } from "@/lib/animations";
import { cn } from "@/lib/utils";

interface HourlyForecastProps {
  hourly: HourlyForecastType[];
}

export function HourlyForecast({ hourly }: HourlyForecastProps) {
  const { tempUnit, language } = useWeatherStore();
  const shouldReduceMotion = useReducedMotion();
  const t = getTranslations(language);
  const isFahrenheit = tempUnit === "fahrenheit";

  if (!hourly || hourly.length === 0) return null;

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
          <Clock className="w-4 h-4" />
        </div>
        <h2 className="text-sm sm:text-base font-semibold tracking-tight text-foreground">
          {t.hourlyForecast}
        </h2>
      </div>

      {/* Horizontally Scrollable Timeline Glass Card */}
      <Card
        variant="glass"
        className="p-4 sm:p-5 overflow-hidden"
      >
        <div className="flex items-center gap-2 sm:gap-3 overflow-x-auto pb-2 pt-1 scrollbar-none no-scrollbar select-none focus:outline-none">
          {hourly.slice(0, 24).map((item, index) => {
            const isFirst = index === 0;
            const temp = convertTemp(item.temperature, isFahrenheit);
            const hasRainRisk = item.precipitationProbability > 0;

            return (
              <div
                key={index}
                className={cn(
                  "flex flex-col items-center justify-between min-w-[70px] sm:min-w-[80px] p-3 rounded-2xl transition-all duration-200",
                  isFirst
                    ? "bg-primary/15 border border-primary/25 shadow-xs"
                    : "glass-panel-subtle hover:bg-white/30 dark:hover:bg-slate-800/40 border border-white/10"
                )}
              >
                {/* Time */}
                <span
                  className={cn(
                    "text-xs font-medium tracking-tight mb-2.5",
                    isFirst ? "font-bold text-primary" : "text-muted-foreground"
                  )}
                >
                  {isFirst ? t.now : item.time}
                </span>

                {/* Condition Icon */}
                <div className="my-1">
                  <WeatherIcon condition={item.condition} size={24} animated />
                </div>

                {/* Rain probability */}
                <div className="h-4 my-1 flex items-center justify-center">
                  {hasRainRisk ? (
                    <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-sky-500 tabular-nums">
                      <Droplets className="w-2.5 h-2.5" />
                      {item.precipitationProbability}%
                    </span>
                  ) : (
                    <span className="text-[10px] text-muted-foreground/40">—</span>
                  )}
                </div>

                {/* Temperature */}
                <span className="text-base sm:text-lg font-semibold tracking-tight tabular-nums text-foreground mt-1">
                  {temp}°
                </span>
              </div>
            );
          })}
        </div>
      </Card>
    </motion.section>
  );
}
