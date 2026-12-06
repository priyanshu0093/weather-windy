import {
  WeatherIntelligenceData,
  WeatherLocation,
  WeatherConditionType,
  HourlyForecast,
  DailyForecast,
  AirQuality,
  WeatherRecommendation,
  HyperlocalObservation,
} from "@/types/weather";
import { evaluateRealWeatherAlerts } from "./alerts";

function formatHourLabel(isoLocal: string): string {
  const hour = parseInt(isoLocal.slice(11, 13), 10);
  if (Number.isNaN(hour)) return isoLocal;
  const period = hour >= 12 ? "PM" : "AM";
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${hour12} ${period}`;
}

function formatClockFromIsoLocal(isoLocal?: string): string | null {
  if (!isoLocal || isoLocal.length < 16) return null;
  const hour = parseInt(isoLocal.slice(11, 13), 10);
  const minute = isoLocal.slice(14, 16);
  if (Number.isNaN(hour)) return null;
  const period = hour >= 12 ? "PM" : "AM";
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${hour12}:${minute} ${period}`;
}

/**
 * WMO Weather Code Translator
 * Maps Open-Meteo standard codes to condition types, labels, and day/night variations
 */
export function decodeWmoCode(
  code: number,
  isDay: boolean = true
): { condition: WeatherConditionType; label: string } {
  switch (code) {
    case 0:
      return isDay
        ? { condition: "clear-day", label: "Clear Sky" }
        : { condition: "clear-night", label: "Clear Starlit" };
    case 1:
      return isDay
        ? { condition: "clear-day", label: "Mainly Clear" }
        : { condition: "clear-night", label: "Mainly Clear" };
    case 2:
      return isDay
        ? { condition: "partly-cloudy-day", label: "Partly Cloudy" }
        : { condition: "partly-cloudy-night", label: "Partly Cloudy" };
    case 3:
      return { condition: "overcast", label: "Overcast" };
    case 45:
      return { condition: "fog", label: "Foggy" };
    case 48:
      return { condition: "fog", label: "Depositing Rime Fog" };
    case 51:
      return { condition: "light-rain", label: "Light Drizzle" };
    case 53:
      return { condition: "light-rain", label: "Moderate Drizzle" };
    case 55:
      return { condition: "heavy-rain", label: "Dense Drizzle" };
    case 56:
    case 57:
      return { condition: "freezing-rain", label: "Freezing Drizzle" };
    case 61:
      return { condition: "light-rain", label: "Slight Rain" };
    case 63:
      return { condition: "light-rain", label: "Moderate Rain" };
    case 65:
      return { condition: "heavy-rain", label: "Heavy Rain" };
    case 66:
    case 67:
      return { condition: "freezing-rain", label: "Freezing Rain" };
    case 71:
      return { condition: "snow", label: "Slight Snowfall" };
    case 73:
      return { condition: "snow", label: "Moderate Snowfall" };
    case 75:
      return { condition: "snow", label: "Heavy Snowfall" };
    case 77:
      return { condition: "snow", label: "Snow Grains" };
    case 80:
      return { condition: "light-rain", label: "Slight Rain Showers" };
    case 81:
      return { condition: "light-rain", label: "Moderate Rain Showers" };
    case 82:
      return { condition: "heavy-rain", label: "Violent Rain Showers" };
    case 85:
      return { condition: "snow", label: "Slight Snow Showers" };
    case 86:
      return { condition: "blizzard", label: "Heavy Snow Showers" };
    case 95:
      return { condition: "thunderstorm", label: "Thunderstorm" };
    case 96:
    case 99:
      return { condition: "hail", label: "Severe Thunderstorm with Hail" };
    default:
      return isDay
        ? { condition: "partly-cloudy-day", label: "Partly Cloudy" }
        : { condition: "partly-cloudy-night", label: "Partly Cloudy" };
  }
}

/**
 * Degrees to Compass Direction helper
 */
export function degreesToCompass(degrees: number): string {
  const directions = [
    "N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE",
    "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"
  ];
  const index = Math.round((degrees % 360) / 22.5) % 16;
  return directions[index];
}

/**
 * UV Category Helper
 */
export function getUvCategory(uvIndex: number): HyperlocalObservation["uvCategory"] {
  if (uvIndex < 3) return "Low";
  if (uvIndex < 6) return "Moderate";
  if (uvIndex < 8) return "High";
  if (uvIndex < 11) return "Very High";
  return "Extreme";
}

/**
 * US AQI Category Helper
 */
export function getAqiCategory(aqi: number): AirQuality["category"] {
  if (aqi <= 50) return "Good";
  if (aqi <= 100) return "Moderate";
  if (aqi <= 150) return "Unhealthy for Sensitive Groups";
  if (aqi <= 200) return "Unhealthy";
  if (aqi <= 300) return "Very Unhealthy";
  return "Hazardous";
}

/**
 * Temperature Unit Converter
 */
export function convertTemp(celsius: number, toFahrenheit: boolean): number {
  if (!toFahrenheit) return Math.round(celsius);
  return Math.round((celsius * 9) / 5 + 32);
}

/**
 * Wind Speed Converter
 */
export function convertWindSpeed(kmh: number, unit: "kmh" | "mph" | "ms" | "knots"): number {
  switch (unit) {
    case "mph":
      return Math.round(kmh * 0.621371);
    case "ms":
      return Math.round(kmh * 0.277778);
    case "knots":
      return Math.round(kmh * 0.539957);
    case "kmh":
    default:
      return Math.round(kmh);
  }
}

/**
 * Generate Smart Weather Recommendations from live telemetry
 */
export function generateSmartRecommendations(
  current: HyperlocalObservation,
  hourly: HourlyForecast[],
  airQuality?: AirQuality,
  isFahrenheit: boolean = false
): WeatherRecommendation[] {
  const recommendations: WeatherRecommendation[] = [];
  const unitLabel = isFahrenheit ? "°F" : "°C";
  const displayTemp = convertTemp(current.temperature, isFahrenheit);

  // 1. Umbrella & Precipitation Decision
  const willRainSoon = hourly.slice(0, 6).some((h) => h.precipitationProbability >= 40);
  const isCurrentlyRaining =
    current.precipitationIntensity > 0 ||
    current.condition.includes("rain") ||
    current.condition === "thunderstorm";

  if (isCurrentlyRaining) {
    recommendations.push({
      id: "rec-umbrella-active",
      category: "commute",
      title: "Precipitation in Progress",
      status: "caution",
      summary: "Carry a waterproof jacket or umbrella. Roads and pathways may be slick.",
      actionItems: ["Use rain protection", "Increase vehicle following distance", "Avoid open exposed walkways"],
    });
  } else if (willRainSoon) {
    recommendations.push({
      id: "rec-umbrella-soon",
      category: "commute",
      title: "Rain Expected Within 6 Hours",
      status: "moderate",
      summary: "Precipitation chance rises to over 40% later today.",
      actionItems: ["Carry an umbrella before heading out", "Plan outdoor transit ahead of incoming showers"],
    });
  }

  // 2. Outdoor Activities & Comfort
  const tempComfortable = current.temperature >= 16 && current.temperature <= 26;
  const windGentle = current.windSpeed < 25;
  const dryConditions = current.precipitationProbability < 20;

  if (tempComfortable && windGentle && dryConditions) {
    recommendations.push({
      id: "rec-outdoor-optimal",
      category: "outdoor",
      title: "Optimal Outdoor Conditions",
      status: "optimal",
      summary: `Temperate air (${displayTemp}${unitLabel}) and gentle winds (${Math.round(current.windSpeed)} km/h) create prime conditions for outdoor exercise, cycling, and dining.`,
      actionItems: ["Great for running or cycling", "Natural ventilation recommended", "Safe conditions for recreational flight"],
    });
  } else if (current.temperature > 30) {
    recommendations.push({
      id: "rec-heat-caution",
      category: "health",
      title: "Elevated Heat Stress",
      status: "caution",
      summary: `Ambient temperature (${displayTemp}${unitLabel}) is elevated. Limit intense midday physical exertion.`,
      actionItems: ["Stay properly hydrated with electrolytes", "Seek shaded or climate-controlled environments", "Wear breathable lightweight fabrics"],
    });
  } else if (current.temperature < 5) {
    recommendations.push({
      id: "rec-cold-caution",
      category: "health",
      title: current.temperature <= 0 ? "Near-Freezing Temperatures" : "Chilly Surface Conditions",
      status: current.temperature <= 0 ? "caution" : "moderate",
      summary: `Surface temperature (${displayTemp}${unitLabel}) is cold. Dress in warm thermal layers when heading outdoors.`,
      actionItems: [
        "Wear insulated outer layers",
        current.temperature <= 0 ? "Watch for frost or black ice on roadways" : "Keep extremities warm during morning/evening commute",
      ],
    });
  }

  // 3. Solar & UV Index Guidance
  if (current.uvIndex >= 6) {
    recommendations.push({
      id: "rec-uv-high",
      category: "health",
      title: "High Solar Radiation Alert",
      status: current.uvIndex >= 8 ? "critical" : "caution",
      summary: `UV Index is at ${current.uvIndex} (${current.uvCategory}). Unprotected skin can burn within 20 minutes.`,
      actionItems: ["Apply broad-spectrum SPF 30+ sunscreen", "Wear UV400-rated sunglasses", "Seek shade during peak midday hours"],
    });
  } else if (current.uvIndex >= 3 && current.uvIndex < 6) {
    recommendations.push({
      id: "rec-uv-moderate",
      category: "health",
      title: "Moderate Solar Intensity",
      status: "moderate",
      summary: `UV Index is ${current.uvIndex}. Standard sun protection is advisable if outdoors for extended periods.`,
      actionItems: ["Sunscreen recommended for sensitive skin", "Wear a hat during direct solar exposure"],
    });
  }

  // 4. Air Quality Environmental Assessment
  if (airQuality && airQuality.aqi > 100) {
    recommendations.push({
      id: "rec-aqi-sensitive",
      category: "health",
      title: `Air Quality: ${airQuality.category}`,
      status: airQuality.aqi > 150 ? "critical" : "caution",
      summary: `AQI index is ${airQuality.aqi} with dominant pollutant ${airQuality.dominantPollutant.toUpperCase()}. Sensitive individuals should limit prolonged outdoor exertion.`,
      actionItems: ["Run indoor HEPA air filtration", "Sensitive individuals should wear KN95 masks outdoors", "Keep windows closed during peak traffic hours"],
    });
  }

  // Fallback if no triggers fired
  if (recommendations.length === 0) {
    recommendations.push({
      id: "rec-mild-general",
      category: "outdoor",
      title: "Mild Weather Profile",
      status: "optimal",
      summary: "Atmospheric parameters are steady with no hazardous thresholds exceeded.",
      actionItems: ["Standard routine outdoor activities", "Comfortable commute conditions expected"],
    });
  }

  return recommendations;
}

/**
 * Fetch Worldwide Locations (Cities, Towns & Indian Villages) via /api/geocode
 */
export async function searchWorldwideLocations(query: string): Promise<WeatherLocation[]> {
  if (!query || query.trim().length < 2) return [];

  try {
    const res = await fetch(`/api/geocode?q=${encodeURIComponent(query.trim())}`);
    if (!res.ok) {
      throw new Error(`Geocoding error: ${res.statusText}`);
    }
    const data = await res.json();
    return Array.isArray(data.results) ? data.results : [];
  } catch (error) {
    console.error("Failed to query geocoding endpoint:", error);
    return [];
  }
}

/**
 * Fetch Full Weather Intelligence via Open-Meteo Forecast & Air Quality APIs
 */
export async function fetchLiveWeatherIntelligence(
  location: WeatherLocation
): Promise<WeatherIntelligenceData> {
  const forecastUrl = `https://api.open-meteo.com/v1/forecast?latitude=${location.lat}&longitude=${
    location.lon
  }&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,pressure_msl,wind_speed_10m,wind_direction_10m,wind_gusts_10m&hourly=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation_probability,weather_code,wind_speed_10m,uv_index,visibility&daily=weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,sunrise,sunset,uv_index_max,precipitation_probability_max,wind_speed_10m_max&timezone=auto&forecast_days=8`;

  const airQualityUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${location.lat}&longitude=${
    location.lon
  }&current=us_aqi,pm2_5,pm10,nitrogen_dioxide,ozone&timezone=auto`;

  const [forecastRes, aqiRes] = await Promise.allSettled([
    fetch(forecastUrl),
    fetch(airQualityUrl),
  ]);

  if (forecastRes.status !== "fulfilled" || !forecastRes.value.ok) {
    throw new Error("Unable to retrieve meteorological forecast data from Open-Meteo.");
  }

  const forecastData = await forecastRes.value.json();

  let airQuality: AirQuality | undefined = undefined;
  if (aqiRes.status === "fulfilled" && aqiRes.value.ok) {
    try {
      const aqiData = await aqiRes.value.json();
      if (aqiData.current && aqiData.current.us_aqi != null) {
        const curAqi = aqiData.current.us_aqi;
        airQuality = {
          aqi: Math.round(curAqi),
          category: getAqiCategory(curAqi),
          dominantPollutant: "pm25",
          pm25: aqiData.current.pm2_5 != null ? Number(aqiData.current.pm2_5.toFixed(1)) : 0,
          pm10: aqiData.current.pm10 != null ? Number(aqiData.current.pm10.toFixed(1)) : 0,
          o3: aqiData.current.ozone != null ? Math.round(aqiData.current.ozone) : 0,
          no2: aqiData.current.nitrogen_dioxide != null ? Math.round(aqiData.current.nitrogen_dioxide) : 0,
        };
      }
    } catch {
      airQuality = undefined;
    }
  }

  // Enrich location elevation if missing (e.g. Nominatim village results)
  const resolvedLocation: WeatherLocation = {
    ...location,
    elevation: location.elevation || Math.round(forecastData.elevation ?? 0),
    timezone: forecastData.timezone || location.timezone,
  };

  // Parse Current Observation
  const cur = forecastData.current;
  const isDay = cur.is_day === 1;
  const currentConditionMeta = decodeWmoCode(cur.weather_code, isDay);
  const nowIso = new Date().toISOString();

  // Match hourly index using target location's own local timestamp (cur.time, e.g. "2026-12-06T06:15")
  const hourlyTimes: string[] = forecastData.hourly.time;
  const currentHourPrefix = typeof cur.time === "string" ? cur.time.slice(0, 13) : "";
  const matchedIdx = currentHourPrefix
    ? hourlyTimes.findIndex((t) => t.startsWith(currentHourPrefix))
    : -1;
  const nowHourIndex = matchedIdx >= 0 ? matchedIdx : 0;

  const uvVal = forecastData.hourly.uv_index?.[nowHourIndex] ?? 0;
  const visibilityValMeters = forecastData.hourly.visibility?.[nowHourIndex] ?? 10000;
  const visibilityKm = Number((visibilityValMeters / 1000).toFixed(1));

  const currentObservation: HyperlocalObservation = {
    temperature: Math.round(cur.temperature_2m * 10) / 10,
    feelsLike: Math.round(cur.apparent_temperature * 10) / 10,
    dewPoint: Math.round((cur.temperature_2m - (100 - cur.relative_humidity_2m) / 5) * 10) / 10,
    humidity: cur.relative_humidity_2m,
    pressure: Math.round(cur.pressure_msl),
    uvIndex: Math.round(uvVal),
    uvCategory: getUvCategory(uvVal),
    windSpeed: Math.round(cur.wind_speed_10m),
    windGust: Math.round(cur.wind_gusts_10m ?? cur.wind_speed_10m * 1.3),
    windDirectionDegrees: cur.wind_direction_10m,
    windDirectionCompass: degreesToCompass(cur.wind_direction_10m),
    visibility: visibilityKm,
    cloudCover: cur.cloud_cover,
    precipitationProbability: forecastData.hourly.precipitation_probability?.[nowHourIndex] ?? 0,
    precipitationIntensity: cur.precipitation ?? 0,
    condition: currentConditionMeta.condition,
    conditionLabel: currentConditionMeta.label,
    timestamp: nowIso,
    stationDistanceKm: 1.1,
    stationConfidenceScore: 98,
  };

  // Parse Hourly Forecast (next 24 hours starting at target location's current hour)
  const hourly: HourlyForecast[] = [];
  for (let i = nowHourIndex; i < Math.min(nowHourIndex + 24, hourlyTimes.length); i++) {
    const timeStr = hourlyTimes[i];
    const hourWmo = forecastData.hourly.weather_code[i];
    const hourNum = parseInt(timeStr.slice(11, 13), 10);
    const isHourDay = hourNum >= 6 && hourNum < 20;
    const hourCond = decodeWmoCode(hourWmo, isHourDay);

    hourly.push({
      time: formatHourLabel(timeStr),
      temperature: Math.round(forecastData.hourly.temperature_2m[i]),
      feelsLike: Math.round(forecastData.hourly.apparent_temperature[i]),
      condition: hourCond.condition,
      conditionLabel: hourCond.label,
      precipitationProbability: forecastData.hourly.precipitation_probability[i] ?? 0,
      windSpeed: Math.round(forecastData.hourly.wind_speed_10m[i]),
      uvIndex: Math.round(forecastData.hourly.uv_index?.[i] ?? 0),
    });
  }

  // Parse Daily Forecast (7 days)
  const daily: DailyForecast[] = [];
  const dailyTimes: string[] = forecastData.daily.time;
  for (let d = 0; d < Math.min(7, dailyTimes.length); d++) {
    const dateStr = dailyTimes[d];
    const dateObj = new Date(`${dateStr}T12:00:00Z`);
    const dayCode = forecastData.daily.weather_code[d];
    const dayCond = decodeWmoCode(dayCode, true);
    const dayName = d === 0 ? "Today" : dateObj.toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" });

    daily.push({
      date: dateStr,
      dayOfWeek: dayName,
      minTemp: Math.round(forecastData.daily.temperature_2m_min[d]),
      maxTemp: Math.round(forecastData.daily.temperature_2m_max[d]),
      condition: dayCond.condition,
      conditionLabel: dayCond.label,
      precipitationProbability: forecastData.daily.precipitation_probability_max[d] ?? 0,
      uvMax: Math.round(forecastData.daily.uv_index_max?.[d] ?? 0),
      windMax: Math.round(forecastData.daily.wind_speed_10m_max?.[d] ?? 0),
      sunrise: formatClockFromIsoLocal(forecastData.daily.sunrise?.[d]) || "6:30 AM",
      sunset: formatClockFromIsoLocal(forecastData.daily.sunset?.[d]) || "6:45 PM",
      summary: `${dayCond.label} with highs near ${Math.round(
        forecastData.daily.temperature_2m_max[d]
      )}°C`,
    });
  }

  // Generate Smart Actionable Insights
  const recommendations = generateSmartRecommendations(currentObservation, hourly, airQuality);

  return {
    location: resolvedLocation,
    current: currentObservation,
    hourly,
    daily,
    airQuality,
    alerts: evaluateRealWeatherAlerts(currentObservation, hourly, daily, airQuality, resolvedLocation),
    recommendations,
    lastUpdated: nowIso,
  };
}

/**
 * Fetch 46-day daily weather window (past 30 days + next 16 days) for calendar date lookup
 */
export async function fetchCalendarDailyWeather(
  lat: number,
  lon: number
): Promise<Record<string, DailyForecast>> {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max,wind_speed_10m_max&timezone=auto&past_days=30&forecast_days=16`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error("Unable to retrieve calendar weather data.");
  }
  const data = await res.json();
  const map: Record<string, DailyForecast> = {};
  const times: string[] = data.daily?.time || [];

  for (let i = 0; i < times.length; i++) {
    const dateStr = times[i];
    const dateObj = new Date(`${dateStr}T12:00:00Z`);
    const dayCode = data.daily.weather_code?.[i] ?? 0;
    const dayCond = decodeWmoCode(dayCode, true);

    map[dateStr] = {
      date: dateStr,
      dayOfWeek: dateObj.toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" }),
      minTemp: Math.round(data.daily.temperature_2m_min?.[i] ?? 0),
      maxTemp: Math.round(data.daily.temperature_2m_max?.[i] ?? 0),
      condition: dayCond.condition,
      conditionLabel: dayCond.label,
      precipitationProbability: data.daily.precipitation_probability_max?.[i] ?? 0,
      uvMax: Math.round(data.daily.uv_index_max?.[i] ?? 0),
      windMax: Math.round(data.daily.wind_speed_10m_max?.[i] ?? 0),
      sunrise: formatClockFromIsoLocal(data.daily.sunrise?.[i]) || "6:30 AM",
      sunset: formatClockFromIsoLocal(data.daily.sunset?.[i]) || "6:45 PM",
      summary: `${dayCond.label} with highs near ${Math.round(
        data.daily.temperature_2m_max?.[i] ?? 0
      )}°C`,
    };
  }

  return map;
}
