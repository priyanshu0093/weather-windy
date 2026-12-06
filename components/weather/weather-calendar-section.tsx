"use client";

import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { motion } from "framer-motion";
import { Calendar as CalendarIcon, Droplets, Wind, Sun, Sunrise, Sunset } from "lucide-react";
import { GlassCalendar } from "@/components/ui/glass-calendar";
import { Card } from "@/components/ui/card";
import { WeatherIcon } from "@/components/weather/weather-icon";
import { useWeatherStore } from "@/hooks/use-weather-store";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { fetchCalendarDailyWeather, convertTemp } from "@/lib/api/weather";
import { scrollRevealVariants, scrollViewport } from "@/lib/animations";

export function WeatherCalendarSection() {
  const { activeLocation, tempUnit, language } = useWeatherStore();
  const shouldReduceMotion = useReducedMotion();
  const isFahrenheit = tempUnit === "fahrenheit";
  const [selectedDate, setSelectedDate] = React.useState<Date>(() => new Date());

  const { data: calendarWeather, isLoading } = useQuery({
    queryKey: ["calendar-weather", activeLocation.lat, activeLocation.lon],
    queryFn: () => fetchCalendarDailyWeather(activeLocation.lat, activeLocation.lon),
    staleTime: 1000 * 60 * 15,
    gcTime: 1000 * 60 * 60,
  });

  const dateKey = format(selectedDate, "yyyy-MM-dd");
  const dayData = calendarWeather?.[dateKey];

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
          <CalendarIcon className="w-4 h-4" />
        </div>
        <h2 className="text-base sm:text-lg font-semibold tracking-tight text-foreground">
          {language === "hi" ? "मौसम कैलेंडर" : "Weather Calendar"}
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 flex justify-center lg:justify-start">
          <GlassCalendar
            selectedDate={selectedDate}
            onDateSelect={setSelectedDate}
            className="w-full"
          />
        </div>

        <div className="lg:col-span-7">
          <Card variant="glass" className="p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-border/30">
              <div>
                <span className="text-xs font-medium text-muted-foreground">
                  {activeLocation.name}
                  {activeLocation.district ? ` (${activeLocation.district})` : ""}
                </span>
                <h3 className="text-lg sm:text-xl font-semibold text-foreground mt-0.5">
                  {format(selectedDate, "EEEE, MMM d, yyyy")}
                </h3>
              </div>

              {dayData && (
                <div className="flex items-center gap-2.5">
                  <WeatherIcon condition={dayData.condition} size={28} animated />
                  <span className="text-sm font-medium text-foreground">
                    {dayData.conditionLabel}
                  </span>
                </div>
              )}
            </div>

            {isLoading ? (
              <p className="text-xs sm:text-sm text-muted-foreground py-6">
                {language === "hi" ? "मौसम डेटा लोड हो रहा है..." : "Loading weather data for selected date..."}
              </p>
            ) : dayData ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3 rounded-2xl glass-panel-subtle border border-white/10">
                    <span className="text-xs text-muted-foreground">
                      {language === "hi" ? "उच्च / निम्न" : "High / Low"}
                    </span>
                    <div className="text-base sm:text-lg font-semibold text-foreground tabular-nums mt-0.5">
                      {convertTemp(dayData.maxTemp, isFahrenheit)}° / {convertTemp(dayData.minTemp, isFahrenheit)}°
                    </div>
                  </div>

                  <div className="p-3 rounded-2xl glass-panel-subtle border border-white/10">
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Droplets className="w-3 h-3 text-sky-500" />
                      {language === "hi" ? "बारिश" : "Rain"}
                    </span>
                    <div className="text-base sm:text-lg font-semibold text-foreground tabular-nums mt-0.5">
                      {dayData.precipitationProbability}%
                    </div>
                  </div>

                  <div className="p-3 rounded-2xl glass-panel-subtle border border-white/10">
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Wind className="w-3 h-3 text-primary" />
                      {language === "hi" ? "अधिकतम हवा" : "Max Wind"}
                    </span>
                    <div className="text-base sm:text-lg font-semibold text-foreground tabular-nums mt-0.5">
                      {dayData.windMax} km/h
                    </div>
                  </div>

                  <div className="p-3 rounded-2xl glass-panel-subtle border border-white/10">
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Sun className="w-3 h-3 text-amber-500" />
                      {language === "hi" ? "अधिकतम UV" : "Max UV"}
                    </span>
                    <div className="text-base sm:text-lg font-semibold text-foreground tabular-nums mt-0.5">
                      {dayData.uvMax}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5">
                    <Sunrise className="w-3.5 h-3.5 text-amber-400" />
                    {language === "hi" ? "सूर्योदय" : "Sunrise"}: {dayData.sunrise}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Sunset className="w-3.5 h-3.5 text-orange-400" />
                    {language === "hi" ? "सूर्यास्त" : "Sunset"}: {dayData.sunset}
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-xs sm:text-sm text-muted-foreground py-4">
                {language === "hi"
                  ? "डेटा पिछले 30 दिनों और अगले 16 दिनों के लिए उपलब्ध है।"
                  : "Weather data is available for the past 30 days and next 16 days."}
              </p>
            )}
          </Card>
        </div>
      </div>
    </motion.section>
  );
}
