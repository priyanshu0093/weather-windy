"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  BrainCircuit,
  ArrowLeft,
  Zap,
  MapPin,
  Clock,
  Droplets,
  Sun,
  Wind,
  Shield,
  Car,
  Bike,
  CheckCircle,
} from "lucide-react";
import { PageShell } from "@/components/layout/page-shell";
import { Container } from "@/components/layout/container";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useWeatherStore } from "@/hooks/use-weather-store";
import { useWeatherQuery } from "@/hooks/use-weather-query";
import { WeatherAlertBanner } from "@/components/weather/weather-alert-banner";
import { AirQualitySection } from "@/components/weather/air-quality-section";
import { WeatherCalendarSection } from "@/components/weather/weather-calendar-section";
import { LocationSearchModal } from "@/components/weather/location-search-modal";
import { estimateRainTimeline } from "@/lib/api/alerts";
import { convertTemp } from "@/lib/api/weather";
import { containerVariants, itemFadeUp } from "@/lib/animations";
import { cn, formatLocationName } from "@/lib/utils";
import { getTranslations } from "@/lib/i18n";

export default function IntelligencePage() {
  const { activeLocation, setIsSearchOpen, tempUnit, language } = useWeatherStore();
  const t = getTranslations(language);
  const { data: weather } = useWeatherQuery();
  const isFahrenheit = tempUnit === "fahrenheit";
  const unitLabel = isFahrenheit ? "°F" : "°C";

  const rainTimeline = weather ? estimateRainTimeline(weather.hourly) : null;

  return (
    <PageShell condition={weather?.current.condition || "clear-day"}>
      <Container className="py-6 sm:py-10 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link href="/">
            <Button variant="glassSubtle" size="sm" className="rounded-xl gap-1.5">
              <ArrowLeft className="w-4 h-4" />
              <span>{t.backToWeather}</span>
            </Button>
          </Link>

          <Button
            variant="glass"
            size="sm"
            onClick={() => setIsSearchOpen(true)}
            className="rounded-xl gap-2 text-xs"
          >
            <MapPin className="w-3.5 h-3.5 text-primary" />
            <span>{formatLocationName(activeLocation)}, {activeLocation.country}</span>
          </Button>
        </div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="space-y-8"
        >
          <motion.div variants={itemFadeUp} className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-primary/10 text-primary">
              <BrainCircuit className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-4xl font-semibold tracking-tight text-foreground">
                {t.navIntelligence}
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground">
                {t.intelligenceSubtitle}
              </p>
            </div>
          </motion.div>

          {/* 1. Rain Arrival & Clearance */}
          {rainTimeline && (
            <motion.div variants={itemFadeUp}>
              <Card
                variant="glass"
                className={cn(
                  "p-5 sm:p-6 border",
                  rainTimeline.hasRain
                    ? "border-sky-500/30 bg-sky-500/5"
                    : "border-emerald-500/25 bg-emerald-500/5"
                )}
              >
                <div className="flex items-center justify-between gap-3 pb-4 border-b border-border/30">
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        "p-2 rounded-xl",
                        rainTimeline.hasRain
                          ? "bg-sky-500/10 text-sky-500"
                          : "bg-emerald-500/10 text-emerald-500"
                      )}
                    >
                      <Droplets className="w-5 h-5" />
                    </div>
                    <h2 className="text-base sm:text-lg font-semibold text-foreground">
                      {rainTimeline.hasRain ? t.rainWindow : t.dryWindow}
                    </h2>
                  </div>

                  <Badge variant={rainTimeline.hasRain ? "warning" : "success"} size="sm">
                    {rainTimeline.hasRain ? t.rainExpected : t.clear}
                  </Badge>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4">
                  <div className="p-3 rounded-2xl glass-panel-subtle border border-white/10">
                    <span className="text-xs text-muted-foreground">{t.expectedStart}</span>
                    <div className="text-base font-semibold text-foreground tabular-nums mt-0.5">
                      {rainTimeline.hasRain && rainTimeline.expectedStart
                        ? rainTimeline.expectedStart
                        : "None"}
                    </div>
                  </div>

                  <div className="p-3 rounded-2xl glass-panel-subtle border border-white/10">
                    <span className="text-xs text-muted-foreground">{t.expectedEnd}</span>
                    <div className="text-base font-semibold text-foreground tabular-nums mt-0.5">
                      {rainTimeline.hasRain && rainTimeline.expectedEnd
                        ? rainTimeline.expectedEnd
                        : t.clear}
                    </div>
                  </div>

                  <div className="p-3 rounded-2xl glass-panel-subtle border border-white/10">
                    <span className="text-xs text-muted-foreground">{t.peakChance}</span>
                    <div className="text-base font-semibold text-foreground tabular-nums mt-0.5">
                      {rainTimeline.peakChance}%
                      {rainTimeline.peakHour ? ` (${rainTimeline.peakHour})` : ""}
                    </div>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-foreground/85 mt-4">
                  {rainTimeline.summary}
                </p>
              </Card>
            </motion.div>
          )}

          {/* 2. Dedicated Air Quality Section */}
          <AirQualitySection airQuality={weather?.airQuality} />

          {/* 3. Interactive Weather Calendar */}
          <WeatherCalendarSection />

          {/* 4. Active Weather Alerts */}
          <motion.div variants={itemFadeUp} className="space-y-3">
            <h2 className="text-base sm:text-lg font-semibold tracking-tight text-foreground flex items-center gap-2">
              <Zap className="w-4 h-4 text-primary" /> {t.weatherAlerts}
            </h2>

            {weather?.alerts && weather.alerts.length > 0 ? (
              <div className="space-y-3">
                {weather.alerts.map((alert) => (
                  <WeatherAlertBanner key={alert.id} alert={alert} />
                ))}
              </div>
            ) : (
              <Card variant="glass" className="p-4 sm:p-5 border border-emerald-500/20 bg-emerald-500/5">
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0" />
                  <p className="text-xs sm:text-sm text-foreground">
                    {t.noAlerts} {formatLocationName(activeLocation)}.
                  </p>
                </div>
              </Card>
            )}
          </motion.div>

          {/* 3. Practical Guidance */}
          <motion.div variants={itemFadeUp} className="space-y-3">
            <h2 className="text-base sm:text-lg font-semibold tracking-tight text-foreground flex items-center gap-2">
              <Shield className="w-4 h-4 text-primary" /> {t.activityGuidance}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Outdoor */}
              <Card variant="glass" className="p-5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
                    <Bike className="w-3.5 h-3.5 text-primary" /> Outdoor
                  </span>
                  <Badge variant="success" size="sm">
                    {weather?.current.temperature &&
                    weather.current.temperature >= 16 &&
                    weather.current.temperature <= 26
                      ? "OPTIMAL"
                      : "MODERATE"}
                  </Badge>
                </div>
                <p className="text-xs sm:text-sm text-foreground/85 leading-relaxed">
                  {weather?.current
                    ? `${convertTemp(weather.current.temperature, isFahrenheit)}${unitLabel}, ${weather.current.humidity}% humidity, ${Math.round(weather.current.windSpeed)} km/h wind.`
                    : "Loading..."}
                </p>
              </Card>

              {/* Travel */}
              <Card variant="glass" className="p-5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
                    <Car className="w-3.5 h-3.5 text-primary" /> Travel & Visibility
                  </span>
                  <Badge
                    variant={
                      weather?.current.visibility && weather.current.visibility >= 10
                        ? "success"
                        : "warning"
                    }
                    size="sm"
                  >
                    {weather?.current.visibility && weather.current.visibility >= 10
                      ? "CLEAR"
                      : "CAUTION"}
                  </Badge>
                </div>
                <p className="text-xs sm:text-sm text-foreground/85 leading-relaxed">
                  {weather?.current
                    ? `Visibility ${weather.current.visibility} km with gusts up to ${weather.current.windGust} km/h.`
                    : "Loading..."}
                </p>
              </Card>

              {/* UV */}
              <Card variant="glass" className="p-5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
                    <Sun className="w-3.5 h-3.5 text-amber-500" /> UV Exposure
                  </span>
                  <Badge
                    variant={
                      weather?.current.uvIndex && weather.current.uvIndex >= 6
                        ? "warning"
                        : "default"
                    }
                    size="sm"
                  >
                    UV {weather?.current.uvIndex ?? 0} ({weather?.current.uvCategory || "Low"})
                  </Badge>
                </div>
                <p className="text-xs sm:text-sm text-foreground/85 leading-relaxed">
                  {weather?.current.uvIndex && weather.current.uvIndex >= 6
                    ? "Use SPF 30+ sunscreen and sunglasses outdoors."
                    : "Low to moderate UV levels."}
                </p>
              </Card>

              {/* Wind */}
              <Card variant="glass" className="p-5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
                    <Wind className="w-3.5 h-3.5 text-primary" /> Wind
                  </span>
                  <Badge variant="default" size="sm">
                    {weather?.current ? `${Math.round(weather.current.windSpeed)} km/h` : "—"}
                  </Badge>
                </div>
                <p className="text-xs sm:text-sm text-foreground/85 leading-relaxed">
                  {weather?.current
                    ? `Direction ${weather.current.windDirectionCompass}, peak gusts ${Math.round(weather.current.windGust)} km/h.`
                    : "Loading..."}
                </p>
              </Card>

              {/* Feels Like & Dew Point */}
              <Card variant="glass" className="p-5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-primary" /> Comfort
                  </span>
                  <Badge variant="default" size="sm">
                    {weather?.current
                      ? `Feels ${convertTemp(weather.current.feelsLike, isFahrenheit)}${unitLabel}`
                      : "—"}
                  </Badge>
                </div>
                <p className="text-xs sm:text-sm text-foreground/85 leading-relaxed">
                  {weather?.current
                    ? `Dew point ${convertTemp(weather.current.dewPoint, isFahrenheit)}${unitLabel} • Humidity ${weather.current.humidity}%.`
                    : "Loading..."}
                </p>
              </Card>
            </div>
          </motion.div>
        </motion.div>
      </Container>
      <LocationSearchModal />
    </PageShell>
  );
}
