"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { AlertCircle, RefreshCw } from "lucide-react";
import { PageShell } from "@/components/layout/page-shell";
import { Container } from "@/components/layout/container";
import { WeatherHero } from "@/components/weather/weather-hero";
import { HourlyForecast } from "@/components/weather/hourly-forecast";
import { WeatherInsights } from "@/components/weather/weather-insights";
import { DailyForecast } from "@/components/weather/daily-forecast";
import { ExplorerPreview } from "@/components/weather/explorer-preview";
import { LocationSearchModal } from "@/components/weather/location-search-modal";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useWeatherQuery } from "@/hooks/use-weather-query";
import { useWeatherStore } from "@/hooks/use-weather-store";
import { getTranslations } from "@/lib/i18n";
import { containerVariants, itemFadeUp } from "@/lib/animations";

export default function Home() {
  const { language } = useWeatherStore();
  const t = getTranslations(language);
  const { data: weather, isLoading, isError, error, refetch, isFetching } = useWeatherQuery();

  const formattedLastUpdated = weather?.lastUpdated
    ? new Date(weather.lastUpdated).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;

  return (
    <PageShell condition={weather?.current.condition || "clear-day"}>
      <Container className="py-4 sm:py-8 space-y-8 sm:space-y-12">
        {/* Loading Skeleton State */}
        {isLoading && (
          <div className="space-y-8 animate-pulse">
            {/* Hero Skeleton */}
            <div className="flex flex-col items-center justify-center space-y-4 pt-10 pb-12">
              <Skeleton className="h-6 w-36 rounded-full" />
              <Skeleton className="h-10 w-64 rounded-2xl" />
              <Skeleton className="h-8 w-44 rounded-full" />
              <Skeleton className="h-28 w-48 rounded-3xl" />
              <Skeleton className="h-8 w-56 rounded-full" />
            </div>

            {/* Hourly Skeleton */}
            <Skeleton className="h-36 rounded-3xl" />

            {/* Metrics Skeleton */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Skeleton className="h-36 rounded-3xl" />
              <Skeleton className="h-36 rounded-3xl" />
              <Skeleton className="h-36 rounded-3xl" />
              <Skeleton className="h-36 rounded-3xl" />
            </div>
          </div>
        )}

        {/* Error State */}
        {isError && (
          <Card variant="glass" className="p-8 text-center max-w-lg mx-auto space-y-4 my-12">
            <div className="w-12 h-12 rounded-2xl bg-destructive/10 text-destructive flex items-center justify-center mx-auto">
              <AlertCircle className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h2 className="text-lg font-semibold text-foreground">
                Unable to Retrieve Weather Telemetry
              </h2>
              <p className="text-xs text-muted-foreground">
                {error?.message || "Open-Meteo connection could not be established."}
              </p>
            </div>
            <Button
              variant="default"
              size="sm"
              onClick={() => refetch()}
              className="gap-2 rounded-xl mx-auto"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Retry Telemetry Ingestion</span>
            </Button>
          </Card>
        )}

        {/* Live Weather Content */}
        {!isLoading && !isError && weather && (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="space-y-8 sm:space-y-12"
          >
            {/* Main Weather Hero */}
            <WeatherHero data={weather} />

            {/* Horizontally Scrollable Hourly Forecast */}
            <HourlyForecast hourly={weather.hourly} />

            {/* Essential Weather Insights (Wind, Humidity, UV, Visibility) */}
            <WeatherInsights observation={weather.current} />

            {/* Seven-Day Forecast */}
            <DailyForecast daily={weather.daily} />

            {/* Weather Explorer Preview */}
            <ExplorerPreview />

            {/* Last updated & Refresh bar */}
            <motion.div
              variants={itemFadeUp}
              className="flex items-center justify-between gap-3 pt-4 border-t border-border/30 text-xs text-muted-foreground px-1"
            >
              <span>
                {formattedLastUpdated ? `${t.updatedAt} ${formattedLastUpdated}` : "Live weather"}
              </span>

              <Button
                variant="ghost"
                size="sm"
                onClick={() => refetch()}
                disabled={isFetching}
                className="h-7 px-2.5 text-xs gap-1.5 rounded-lg hover:bg-foreground/5"
                aria-label="Refresh weather data"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${isFetching ? "animate-spin text-primary" : ""}`}
                />
                <span>{isFetching ? t.refreshing : t.refresh}</span>
              </Button>
            </motion.div>
          </motion.div>
        )}
      </Container>

      {/* Global Location Search Modal */}
      <LocationSearchModal />
    </PageShell>
  );
}
