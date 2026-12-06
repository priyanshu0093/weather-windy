import * as React from "react";
import {
  Sun,
  Moon,
  CloudSun,
  CloudMoon,
  Cloud,
  CloudFog,
  CloudRain,
  CloudRainWind,
  CloudLightning,
  CloudSnow,
  Snowflake,
  Wind,
  CloudHail,
  LucideProps,
} from "lucide-react";
import { WeatherConditionType } from "@/types/weather";
import { cn } from "@/lib/utils";

interface WeatherIconProps extends Omit<LucideProps, "ref"> {
  condition: WeatherConditionType;
  animated?: boolean;
}

export function WeatherIcon({
  condition,
  className,
  size = 24,
  animated = false,
  ...props
}: WeatherIconProps) {
  const iconMap: Record<WeatherConditionType, React.ElementType> = {
    "clear-day": Sun,
    "clear-night": Moon,
    "partly-cloudy-day": CloudSun,
    "partly-cloudy-night": CloudMoon,
    "cloudy": Cloud,
    "overcast": Cloud,
    "mist": CloudFog,
    "fog": CloudFog,
    "light-rain": CloudRain,
    "heavy-rain": CloudRainWind,
    "freezing-rain": Snowflake,
    "thunderstorm": CloudLightning,
    "snow": CloudSnow,
    "blizzard": Snowflake,
    "windy": Wind,
    "hail": CloudHail,
  };

  const colorMap: Record<WeatherConditionType, string> = {
    "clear-day": "text-amber-500 dark:text-amber-400 drop-shadow-[0_0_8px_rgba(245,158,11,0.35)]",
    "clear-night": "text-indigo-400 dark:text-indigo-300 drop-shadow-[0_0_8px_rgba(129,140,248,0.3)]",
    "partly-cloudy-day": "text-amber-400 dark:text-amber-300",
    "partly-cloudy-night": "text-indigo-300 dark:text-indigo-200",
    "cloudy": "text-slate-400 dark:text-slate-300",
    "overcast": "text-slate-400 dark:text-slate-300",
    "mist": "text-sky-300 dark:text-sky-200",
    "fog": "text-sky-300 dark:text-sky-200",
    "light-rain": "text-sky-400 dark:text-sky-300",
    "heavy-rain": "text-blue-500 dark:text-blue-400",
    "freezing-rain": "text-teal-300 dark:text-teal-200",
    "thunderstorm": "text-purple-400 dark:text-purple-300",
    "snow": "text-cyan-200 dark:text-cyan-100",
    "blizzard": "text-cyan-300 dark:text-cyan-200",
    "windy": "text-teal-400 dark:text-teal-300",
    "hail": "text-blue-300 dark:text-blue-200",
  };

  const IconComponent = iconMap[condition] || Cloud;

  return (
    <IconComponent
      size={size}
      className={cn(
        colorMap[condition],
        animated && "transition-transform duration-300 hover:scale-110",
        className
      )}
      {...props}
    />
  );
}
