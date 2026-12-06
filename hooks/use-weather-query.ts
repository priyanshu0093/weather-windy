"use client";

import { useQuery } from "@tanstack/react-query";
import { useWeatherStore } from "./use-weather-store";
import { fetchLiveWeatherIntelligence } from "@/lib/api/weather";
import { WeatherIntelligenceData } from "@/types/weather";

export function useWeatherQuery() {
  const { activeLocation } = useWeatherStore();

  return useQuery<WeatherIntelligenceData, Error>({
    queryKey: ["weather-intelligence", activeLocation.lat, activeLocation.lon, activeLocation.id],
    queryFn: () => fetchLiveWeatherIntelligence(activeLocation),
    staleTime: 1000 * 60 * 5, // 5 minutes fresh
    gcTime: 1000 * 60 * 30, // 30 minutes cache retention
    retry: 2,
    refetchOnWindowFocus: false,
  });
}
