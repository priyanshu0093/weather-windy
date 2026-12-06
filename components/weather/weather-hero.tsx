"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { ArrowDown, ArrowUp, MapPin, Bookmark, Home } from "lucide-react";
import { WeatherIntelligenceData } from "@/types/weather";
import { WeatherIcon } from "./weather-icon";
import { useWeatherStore } from "@/hooks/use-weather-store";
import { getTranslations } from "@/lib/i18n";
import { convertTemp } from "@/lib/api/weather";
import { itemFadeUp, springTransition } from "@/lib/animations";
import { cn } from "@/lib/utils";

interface WeatherHeroProps {
  data: WeatherIntelligenceData;
}

function formatHeroDate(timezone: string, language: "en" | "hi"): string {
  const locale = language === "hi" ? "hi-IN" : "en-US";
  const options: Intl.DateTimeFormatOptions = {
    weekday: "long",
    month: "long",
    day: "numeric",
  };
  try {
    if (timezone && timezone !== "auto") {
      return new Intl.DateTimeFormat(locale, { ...options, timeZone: timezone }).format(new Date());
    }
  } catch {
    // Fallback to browser timezone if invalid timezone string
  }
  return new Intl.DateTimeFormat(locale, options).format(new Date());
}

export function WeatherHero({ data }: WeatherHeroProps) {
  const {
    tempUnit,
    language,
    setIsSearchOpen,
    homeLocation,
    setHomeLocation,
    favoriteLocations,
    addFavoriteLocation,
    removeFavoriteLocation,
  } = useWeatherStore();
  const t = getTranslations(language);
  const isFahrenheit = tempUnit === "fahrenheit";

  const { current, location, daily } = data;
  const todayDaily = daily[0];

  const currentTemp = convertTemp(current.temperature, isFahrenheit);
  const feelsLikeTemp = convertTemp(current.feelsLike, isFahrenheit);
  const highTemp = todayDaily ? convertTemp(todayDaily.maxTemp, isFahrenheit) : null;
  const lowTemp = todayDaily ? convertTemp(todayDaily.minTemp, isFahrenheit) : null;
  const formattedDate = formatHeroDate(location.timezone, language);

  const isFavorite = favoriteLocations.some((loc) => loc.id === location.id);
  const isHome = homeLocation?.id === location.id;

  const handleToggleHome = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isHome) {
      setHomeLocation(null);
    } else {
      setHomeLocation(location);
      addFavoriteLocation(location);
    }
  };

  const handleToggleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isFavorite) {
      removeFavoriteLocation(location.id);
    } else {
      addFavoriteLocation(location);
    }
  };

  return (
    <motion.section
      variants={itemFadeUp}
      className="relative w-full pt-4 pb-8 sm:pb-12 text-center select-none"
    >
      <div className="max-w-3xl mx-auto flex flex-col items-center">
        {/* Current Day & Date */}
        <p className="text-xs sm:text-sm font-medium text-muted-foreground mb-1.5 tracking-wide">
          {formattedDate}
        </p>

        {/* Location, Country & Bookmark button */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-5 sm:mb-6">
          <motion.button
            onClick={() => setIsSearchOpen(true)}
            className="group inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1 hover:opacity-90 transition-opacity"
            aria-label="Change location"
          >
            <h1 className="text-2xl sm:text-4xl md:text-5xl font-semibold tracking-tight text-foreground drop-shadow-xs">
              {location.name}
              {location.district &&
              location.district.toLowerCase() !== location.name.toLowerCase() ? (
                <span className="text-lg sm:text-2xl md:text-3xl font-normal text-muted-foreground">
                  {" "}({location.district})
                </span>
              ) : null}
            </h1>
            <span className="text-sm sm:text-base font-normal text-muted-foreground group-hover:text-primary transition-colors">
              {location.country}
            </span>
            <MapPin className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-transform group-hover:scale-110" />
          </motion.button>

          {/* Set as Home Location */}
          <button
            onClick={handleToggleHome}
            className={cn(
              "p-1.5 rounded-xl transition-all duration-200 border",
              isHome
                ? "bg-primary/15 text-primary border-primary/30"
                : "glass-panel-subtle text-muted-foreground hover:text-foreground border-white/10"
            )}
            title={isHome ? "Home location (auto-loads daily)" : "Set as Home location"}
            aria-label={isHome ? "Home location" : "Set as Home location"}
          >
            <Home
              className={cn(
                "w-4 h-4 transition-transform active:scale-90",
                isHome && "text-primary"
              )}
            />
          </button>

          {/* Toggle Favorite Bookmark */}
          <button
            onClick={handleToggleFavorite}
            className={cn(
              "p-1.5 rounded-xl transition-all duration-200 border",
              isFavorite
                ? "bg-amber-500/15 text-amber-500 border-amber-500/30"
                : "glass-panel-subtle text-muted-foreground hover:text-foreground border-white/10"
            )}
            title={isFavorite ? "Remove from saved locations" : "Save this location"}
            aria-label={isFavorite ? "Remove from saved locations" : "Save this location"}
          >
            <Bookmark
              className={cn(
                "w-4 h-4 transition-transform active:scale-90",
                isFavorite && "fill-amber-500 text-amber-500"
              )}
            />
          </button>
        </div>

        {/* Atmospheric Condition Pill */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={springTransition}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-panel-subtle border border-white/25 dark:border-white/10 mb-6"
        >
          <WeatherIcon condition={current.condition} size={20} animated />
          <span className="text-sm sm:text-base font-medium text-foreground tracking-tight">
            {current.conditionLabel}
          </span>
        </motion.div>

        {/* Hero Temperature Presentation */}
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ ...springTransition, delay: 0.15 }}
          className="relative inline-flex items-start justify-center"
        >
          <span className="text-7xl sm:text-8xl md:text-9xl font-light tracking-tighter tabular-nums leading-none text-foreground drop-shadow-sm pl-2 sm:pl-4">
            {currentTemp}
          </span>
          <span className="text-3xl sm:text-4xl md:text-5xl font-light text-muted-foreground ml-1 mt-1 sm:mt-2">
            °
          </span>
        </motion.div>

        {/* Feels-like and High / Low Summary Pill */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.25 }}
          className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 mt-6 text-xs sm:text-sm text-foreground/90 font-medium"
        >
          <div className="px-3.5 py-1.5 rounded-full glass-panel-subtle border border-white/15 dark:border-white/10">
            <span>{t.feelsLike} </span>
            <span className="font-semibold text-foreground tabular-nums">
              {feelsLikeTemp}°
            </span>
          </div>

          {highTemp !== null && lowTemp !== null && (
            <div className="flex items-center gap-3 px-3.5 py-1.5 rounded-full glass-panel-subtle border border-white/15 dark:border-white/10 tabular-nums">
              <span className="flex items-center gap-1 text-foreground/80">
                <ArrowUp className="w-3.5 h-3.5 text-rose-500" />
                <span className="font-semibold text-foreground">{highTemp}°</span>
              </span>
              <span className="text-muted-foreground/40">•</span>
              <span className="flex items-center gap-1 text-foreground/80">
                <ArrowDown className="w-3.5 h-3.5 text-sky-500" />
                <span className="font-semibold text-foreground">{lowTemp}°</span>
              </span>
            </div>
          )}
        </motion.div>
      </div>
    </motion.section>
  );
}
