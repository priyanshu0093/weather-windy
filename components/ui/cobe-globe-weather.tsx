"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import {
  MapPin,
  Check,
  Wind,
  Droplets,
  Search,
} from "lucide-react";
import { WeatherLocation, WeatherConditionType } from "@/types/weather";
import { useWeatherStore } from "@/hooks/use-weather-store";
import { decodeWmoCode, convertTemp } from "@/lib/api/weather";
import { WeatherIcon } from "@/components/weather/weather-icon";
import { Globe, GlobeMarker } from "@/components/ui/cobe-globe";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn, formatLocationName } from "@/lib/utils";

export interface GlobalStationWeather {
  location: WeatherLocation;
  temperature: number;
  condition: WeatherConditionType;
  conditionLabel: string;
  windSpeed: number;
  humidity: number;
}

export const WORLD_REFERENCE_STATIONS: WeatherLocation[] = [
  { id: "loc-tokyo", name: "Tokyo", region: "Kanto", country: "Japan", lat: 35.6762, lon: 139.6503, elevation: 40, timezone: "Asia/Tokyo", isHyperlocalAvailable: true },
  { id: "loc-london", name: "London", region: "England", country: "United Kingdom", lat: 51.5074, lon: -0.1278, elevation: 25, timezone: "Europe/London", isHyperlocalAvailable: true },
  { id: "loc-new-york", name: "New York", region: "New York", country: "United States", lat: 40.7128, lon: -74.006, elevation: 10, timezone: "America/New_York", isHyperlocalAvailable: true },
  { id: "loc-zurich", name: "Zurich", region: "Zurich", country: "Switzerland", lat: 47.3769, lon: 8.5417, elevation: 408, timezone: "Europe/Zurich", isHyperlocalAvailable: true },
  { id: "loc-san-francisco", name: "San Francisco", region: "California", country: "United States", lat: 37.7749, lon: -122.4194, elevation: 16, timezone: "America/Los_Angeles", isHyperlocalAvailable: true },
  { id: "loc-sydney", name: "Sydney", region: "NSW", country: "Australia", lat: -33.8688, lon: 151.2093, elevation: 19, timezone: "Australia/Sydney", isHyperlocalAvailable: true },
  { id: "loc-singapore", name: "Singapore", region: "Central", country: "Singapore", lat: 1.3521, lon: 103.8198, elevation: 15, timezone: "Asia/Singapore", isHyperlocalAvailable: true },
  { id: "loc-cairo", name: "Cairo", region: "Cairo", country: "Egypt", lat: 30.0444, lon: 31.2357, elevation: 23, timezone: "Africa/Cairo", isHyperlocalAvailable: true },
  { id: "loc-rio", name: "Rio de Janeiro", region: "RJ", country: "Brazil", lat: -22.9068, lon: -43.1729, elevation: 5, timezone: "America/Sao_Paulo", isHyperlocalAvailable: true },
  { id: "loc-reykjavik", name: "Reykjavik", region: "Capital Region", country: "Iceland", lat: 64.1466, lon: -21.9426, elevation: 8, timezone: "Atlantic/Reykjavik", isHyperlocalAvailable: true },
  { id: "loc-dubai", name: "Dubai", region: "Dubai", country: "United Arab Emirates", lat: 25.2048, lon: 55.2708, elevation: 11, timezone: "Asia/Dubai", isHyperlocalAvailable: true },
  { id: "loc-cape-town", name: "Cape Town", region: "Western Cape", country: "South Africa", lat: -33.9249, lon: 18.4241, elevation: 25, timezone: "Africa/Johannesburg", isHyperlocalAvailable: true },
  { id: "loc-mumbai", name: "Mumbai", region: "Maharashtra", country: "India", lat: 19.076, lon: 72.8777, elevation: 14, timezone: "Asia/Kolkata", isHyperlocalAvailable: true },
];

export function GlobeWeather() {
  const { theme, resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark" || theme === "dark";

  const { activeLocation, setActiveLocation, tempUnit, setIsSearchOpen } = useWeatherStore();
  const isFahrenheit = tempUnit === "fahrenheit";

  const [stationsWeather, setStationsWeather] = React.useState<Map<string, GlobalStationWeather>>(new Map());
  const [customSelectedStation, setCustomSelectedStation] = React.useState<WeatherLocation | null>(null);
  const selectedStation = customSelectedStation || activeLocation;

  // Fetch real live weather for all world reference stations in one batch request
  React.useEffect(() => {
    let isMounted = true;
    const fetchGlobalStations = async () => {
      try {
        const lats = WORLD_REFERENCE_STATIONS.map((s) => s.lat).join(",");
        const lons = WORLD_REFERENCE_STATIONS.map((s) => s.lon).join(",");
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lons}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m`;

        const res = await fetch(url);
        if (!res.ok) return;
        const data = await res.json();

        if (Array.isArray(data) && isMounted) {
          const newMap = new Map<string, GlobalStationWeather>();
          data.forEach((item, index) => {
            const loc = WORLD_REFERENCE_STATIONS[index];
            if (!loc) return;
            const cur = item.current;
            const isDay = cur.is_day === 1;
            const condMeta = decodeWmoCode(cur.weather_code, isDay);

            newMap.set(loc.id, {
              location: loc,
              temperature: cur.temperature_2m,
              condition: condMeta.condition,
              conditionLabel: condMeta.label,
              windSpeed: cur.wind_speed_10m,
              humidity: cur.relative_humidity_2m,
            });
          });
          setStationsWeather(newMap);
        }
      } catch (err) {
        console.error("Failed to fetch world stations batch weather:", err);
      }
    };

    fetchGlobalStations();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleSelectStation = (station: WeatherLocation) => {
    setCustomSelectedStation(station);
  };

  const handleApplyAsActive = (station: WeatherLocation) => {
    setActiveLocation(station);
    setCustomSelectedStation(null);
  };

  const markers: GlobeMarker[] = React.useMemo(() => {
    const list: GlobeMarker[] = WORLD_REFERENCE_STATIONS.map((station) => {
      const stationData = stationsWeather.get(station.id);
      const tempText = stationData
        ? ` ${convertTemp(stationData.temperature, isFahrenheit)}°`
        : "";
      return {
        id: station.id.replace(/[^a-zA-Z0-9_-]/g, ""),
        location: [station.lat, station.lon],
        label: `${station.name}${tempText}`,
      };
    });

    if (!WORLD_REFERENCE_STATIONS.some((s) => s.id === selectedStation.id)) {
      list.push({
        id: selectedStation.id.replace(/[^a-zA-Z0-9_-]/g, ""),
        location: [selectedStation.lat, selectedStation.lon],
        label: selectedStation.name,
      });
    }

    return list;
  }, [stationsWeather, selectedStation, isFahrenheit]);

  const baseColor: [number, number, number] = React.useMemo(
    () => (isDark ? [0.15, 0.2, 0.32] : [1, 1, 1]),
    [isDark]
  );
  const markerColor: [number, number, number] = React.useMemo(
    () => (isDark ? [0.25, 0.65, 1] : [0.3, 0.45, 0.85]),
    [isDark]
  );
  const glowColor: [number, number, number] = React.useMemo(
    () => (isDark ? [0.1, 0.2, 0.4] : [0.94, 0.93, 0.91]),
    [isDark]
  );

  const selectedWeatherData = stationsWeather.get(selectedStation.id);

  return (
    <div className="w-full space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
        {/* Cobe Interactive 3D Globe */}
        <div className="lg:col-span-2 w-full max-w-[340px] sm:max-w-[500px] lg:max-w-[560px] mx-auto">
          <Globe
            markers={markers}
            markerColor={markerColor}
            baseColor={baseColor}
            arcColor={markerColor}
            glowColor={glowColor}
            dark={isDark ? 1 : 0}
            mapBrightness={isDark ? 6 : 10}
            markerSize={0.025}
            markerElevation={0.01}
          />
        </div>

        {/* Selected Location Telemetry Card */}
        <div className="space-y-4">
          <div className="glass-panel rounded-3xl p-6 border border-white/20 dark:border-white/10 space-y-4 shadow-xl">
            <div className="flex items-start justify-between gap-3 pb-2 border-b border-border/30">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  Selected Meteorological Station
                </span>
                <h4 className="text-xl sm:text-2xl font-semibold text-foreground tracking-tight flex items-center gap-2 mt-0.5">
                  <MapPin className="w-5 h-5 text-primary" />
                  <span>{formatLocationName(selectedStation)}</span>
                </h4>
                <p className="text-xs text-muted-foreground">
                  {selectedStation.region}, {selectedStation.country} • {selectedStation.elevation}m ASL
                </p>
              </div>

              <Badge variant="glassAccent" size="sm">
                Live Sensor
              </Badge>
            </div>

            {selectedWeatherData ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 rounded-2xl glass-panel-subtle border border-white/10">
                  <div className="flex items-center gap-3">
                    <WeatherIcon condition={selectedWeatherData.condition} size={28} animated />
                    <div>
                      <div className="text-sm font-semibold text-foreground">
                        {selectedWeatherData.conditionLabel}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Atmospheric Condition
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-2xl font-semibold tracking-tight tabular-nums text-foreground">
                      {convertTemp(selectedWeatherData.temperature, isFahrenheit)}°
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      {isFahrenheit ? "Fahrenheit" : "Celsius"}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-2xl glass-panel-subtle border border-white/10">
                    <div className="text-muted-foreground flex items-center gap-1.5 mb-1">
                      <Wind className="w-3.5 h-3.5 text-primary" /> Wind Velocity
                    </div>
                    <div className="font-semibold text-foreground tabular-nums text-sm">
                      {Math.round(selectedWeatherData.windSpeed)} km/h
                    </div>
                  </div>

                  <div className="p-3 rounded-2xl glass-panel-subtle border border-white/10">
                    <div className="text-muted-foreground flex items-center gap-1.5 mb-1">
                      <Droplets className="w-3.5 h-3.5 text-teal-400" /> Humidity
                    </div>
                    <div className="font-semibold text-foreground tabular-nums text-sm">
                      {selectedWeatherData.humidity}%
                    </div>
                  </div>
                </div>

                <div className="pt-2">
                  <Button
                    variant={selectedStation.id === activeLocation.id ? "glassSubtle" : "default"}
                    size="default"
                    onClick={() => handleApplyAsActive(selectedStation)}
                    className="w-full rounded-2xl text-xs sm:text-sm font-semibold gap-2 shadow-sm"
                  >
                    {selectedStation.id === activeLocation.id ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-500" />
                        <span>Active Forecast Station</span>
                      </>
                    ) : (
                      <>
                        <MapPin className="w-4 h-4" />
                        <span>Set as Active Weather Station</span>
                      </>
                    )}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="p-6 text-center text-xs text-muted-foreground">
                Retrieving station telemetry...
              </div>
            )}
          </div>

          {/* Quick World Station Buttons */}
          <div className="glass-panel-subtle rounded-3xl p-4 border border-white/10 space-y-2.5">
            <div className="flex items-center justify-between px-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                World Cities
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsSearchOpen(true)}
                className="h-7 px-2 text-xs gap-1 text-primary"
              >
                <Search className="w-3.5 h-3.5" />
                <span>Search</span>
              </Button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {WORLD_REFERENCE_STATIONS.map((station) => {
                const isCurrent = station.id === selectedStation.id;
                const stationData = stationsWeather.get(station.id);
                return (
                  <button
                    key={station.id}
                    onClick={() => handleSelectStation(station)}
                    className={cn(
                      "px-2.5 py-1 rounded-xl text-xs font-medium transition-all select-none flex items-center gap-1.5",
                      isCurrent
                        ? "bg-primary text-primary-foreground font-semibold shadow-xs"
                        : "glass-panel hover:bg-foreground/5 text-foreground/80 border border-white/10"
                    )}
                  >
                    <span>{station.name}</span>
                    {stationData && (
                      <span className="opacity-80 text-[11px] tabular-nums">
                        {convertTemp(stationData.temperature, isFahrenheit)}°
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
