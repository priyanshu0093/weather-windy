"use client";

import * as React from "react";
import { motion } from "framer-motion";
import {
  Wind,
  Droplets,
  Sun,
  Eye,
  Layers,
} from "lucide-react";
import { HyperlocalObservation } from "@/types/weather";
import { WeatherMetricTile } from "./weather-metric-tile";
import { useWeatherStore } from "@/hooks/use-weather-store";
import { getTranslations } from "@/lib/i18n";
import { convertWindSpeed, convertTemp } from "@/lib/api/weather";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { scrollRevealVariants, scrollStaggerVariants, scrollViewport } from "@/lib/animations";

interface WeatherInsightsProps {
  observation: HyperlocalObservation;
}

export function WeatherInsights({
  observation,
}: WeatherInsightsProps) {
  const { windSpeedUnit, tempUnit, language } = useWeatherStore();
  const shouldReduceMotion = useReducedMotion();
  const t = getTranslations(language);
  const isFahrenheit = tempUnit === "fahrenheit";
  const displayDewPoint = convertTemp(observation.dewPoint, isFahrenheit);

  const formattedWindSpeed = convertWindSpeed(observation.windSpeed, windSpeedUnit);
  const formattedGust = convertWindSpeed(observation.windGust, windSpeedUnit);

  const uvColorMap: Record<HyperlocalObservation["uvCategory"], string> = {
    Low: "bg-emerald-400",
    Moderate: "bg-amber-400",
    High: "bg-orange-400",
    "Very High": "bg-rose-500",
    Extreme: "bg-purple-500",
  };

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
          <Layers className="w-4 h-4" />
        </div>
        <h2 className="text-sm sm:text-base font-semibold tracking-tight text-foreground">
          {t.weatherDetails}
        </h2>
      </div>

      {/* Grid of Micro-metric tiles */}
      <motion.div
        variants={scrollStaggerVariants}
        initial={shouldReduceMotion ? false : "hidden"}
        whileInView="visible"
        viewport={scrollViewport}
        className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4"
      >
        {/* 1. Wind & Direction */}
        <WeatherMetricTile
          title={t.windVelocity}
          icon={<Wind />}
          value={formattedWindSpeed}
          unit={windSpeedUnit.toUpperCase()}
          subtitle={`Gusts ${formattedGust} ${windSpeedUnit.toUpperCase()} • ${observation.windDirectionCompass} (${observation.windDirectionDegrees}°)`}
          statusBadge={{
            text: observation.windSpeed < 20 ? "Gentle" : observation.windSpeed < 45 ? "Breezy" : "High Gale",
            variant: observation.windSpeed < 20 ? "success" : observation.windSpeed < 45 ? "default" : "warning",
          }}
          progressValue={Math.min((observation.windSpeed / 80) * 100, 100)}
          progressColor="bg-sky-400"
        />

        {/* 2. Humidity & Dew Point */}
        <WeatherMetricTile
          title={t.relativeHumidity}
          icon={<Droplets />}
          value={observation.humidity}
          unit="%"
          subtitle={`Dew point ${displayDewPoint}° • ${observation.humidity > 65 ? "Moist air" : "Comfortable"}`}
          statusBadge={{
            text: observation.humidity > 70 ? "Humid" : "Normal",
            variant: "neutral",
          }}
          progressValue={observation.humidity}
          progressColor="bg-teal-400"
        />

        {/* 3. Solar Radiation & UV Index */}
        <WeatherMetricTile
          title={t.uvIndex}
          icon={<Sun />}
          value={observation.uvIndex}
          unit={observation.uvCategory}
          subtitle={
            observation.uvIndex >= 6
              ? "Sun protection required"
              : observation.uvIndex >= 3
              ? "Moderate exposure risk"
              : "Minimal solar hazard"
          }
          statusBadge={{
            text: observation.uvCategory,
            variant: observation.uvIndex < 3 ? "success" : observation.uvIndex < 6 ? "default" : "warning",
          }}
          progressValue={Math.min((observation.uvIndex / 11) * 100, 100)}
          progressColor={uvColorMap[observation.uvCategory]}
        />

        {/* 4. Optical Atmospheric Visibility */}
        <WeatherMetricTile
          title={t.visibility}
          icon={<Eye />}
          value={observation.visibility}
          unit="km"
          subtitle={observation.visibility >= 10 ? "Clear horizon line" : "Reduced optical clarity"}
          statusBadge={{
            text: observation.visibility >= 10 ? "Optimal" : "Hazy",
            variant: observation.visibility >= 10 ? "success" : "warning",
          }}
          progressValue={Math.min((observation.visibility / 20) * 100, 100)}
          progressColor="bg-indigo-400"
        />
      </motion.div>
    </motion.section>
  );
}
