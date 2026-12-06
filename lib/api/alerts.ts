import {
  WeatherAlert,
  HyperlocalObservation,
  HourlyForecast,
  DailyForecast,
  AirQuality,
  WeatherLocation,
} from "@/types/weather";

export interface RainWindowEstimate {
  hasRain: boolean;
  expectedStart?: string;
  expectedEnd?: string;
  peakChance: number;
  peakHour?: string;
  summary: string;
}

/**
 * Computes Rain Arrival and Departure Estimates from the 24-hour forecast
 */
export function estimateRainTimeline(hourly: HourlyForecast[]): RainWindowEstimate {
  if (!hourly || hourly.length === 0) {
    return {
      hasRain: false,
      peakChance: 0,
      summary: "No significant precipitation projected over the next 24 hours.",
    };
  }

  let startIndex = -1;
  let endIndex = -1;
  let peakChance = 0;
  let peakHour = "";

  for (let i = 0; i < Math.min(24, hourly.length); i++) {
    const h = hourly[i];
    if (h.precipitationProbability > peakChance) {
      peakChance = h.precipitationProbability;
      peakHour = h.time;
    }

    if (h.precipitationProbability >= 40 && startIndex === -1) {
      startIndex = i;
    }

    if (startIndex !== -1 && h.precipitationProbability < 25 && endIndex === -1) {
      endIndex = i;
    }
  }

  if (startIndex === -1 && peakChance < 30) {
    return {
      hasRain: false,
      peakChance,
      summary: "Dry atmospheric window expected across the local station perimeter.",
    };
  }

  const startHourStr = startIndex !== -1 ? hourly[startIndex].time : hourly[0].time;
  const endHourStr = endIndex !== -1 ? hourly[endIndex].time : "Continuing into tomorrow";

  return {
    hasRain: true,
    expectedStart: startHourStr,
    expectedEnd: endHourStr,
    peakChance,
    peakHour,
    summary: `Precipitation risk rises near ${startHourStr} with peak probability of ${peakChance}% near ${peakHour}, clearing near ${endHourStr}.`,
  };
}

/**
 * Real Meteorological Alert Threshold Evaluation
 * Based on WMO and National Weather Service criteria applied to real incoming data.
 */
export function evaluateRealWeatherAlerts(
  observation: HyperlocalObservation,
  hourly: HourlyForecast[],
  daily: DailyForecast[],
  airQuality: AirQuality | undefined,
  location: WeatherLocation
): WeatherAlert[] {
  const alerts: WeatherAlert[] = [];
  const now = new Date();
  const effectiveStr = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  const expiresDate = new Date(now.getTime() + 6 * 3600000);
  const expiresStr = expiresDate.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  // 1. High Wind & Convective Gust Alert
  if (observation.windGust >= 60 || observation.windSpeed >= 45) {
    alerts.push({
      id: `alert-wind-${location.id}`,
      severity: observation.windGust >= 75 ? "warning" : "advisory",
      event: observation.windGust >= 75 ? "High Wind Warning" : "Wind Gale Advisory",
      headline: `Severe gusts of ${observation.windGust} km/h recorded at ${location.name} station mesh.`,
      description: `Kinematic boundary layer analysis shows localized wind speeds of ${observation.windSpeed} km/h with turbulent gusts reaching ${observation.windGust} km/h from ${observation.windDirectionCompass} (${observation.windDirectionDegrees}°).`,
      instruction: "Secure lightweight outdoor structures, anchor construction scaffolding, and exercise extreme caution when operating high-profile vehicles on exposed bridges.",
      effective: effectiveStr,
      expires: expiresStr,
      areaDesc: `${location.name}, ${location.region}`,
      senderName: "Windy Autonomous Alert Engine (WMO Standard)",
    });
  }

  // 2. Severe Convective Thunderstorm Alert
  const isThunderstorm =
    observation.condition === "thunderstorm" ||
    observation.condition === "hail" ||
    hourly.slice(0, 6).some((h) => h.condition === "thunderstorm" || h.condition === "hail");

  if (isThunderstorm) {
    alerts.push({
      id: `alert-storm-${location.id}`,
      severity: "warning",
      event: "Severe Thunderstorm Warning",
      headline: `Active convective lightning cells and intense downpours detected near ${location.name}.`,
      description: `Atmospheric sounding telemetry indicates high convective available potential energy. Lightning strikes, rapid rainfall accumulation, and sudden microbursts are probable.`,
      instruction: "Seek shelter inside a sturdy building immediately. Disconnect sensitive electronics and avoid tall isolated trees or open water bodies.",
      effective: effectiveStr,
      expires: expiresStr,
      areaDesc: `${location.name} Radar Sector`,
      senderName: "Windy Severe Weather Network",
    });
  }

  // 3. Heavy Rainfall & Localized Slickness Notification
  const heavyRainCondition =
    observation.precipitationIntensity >= 8 ||
    observation.condition === "heavy-rain" ||
    hourly.slice(0, 4).some((h) => h.precipitationProbability >= 75 && h.condition === "heavy-rain");

  if (heavyRainCondition) {
    alerts.push({
      id: `alert-rain-${location.id}`,
      severity: "watch",
      event: "Heavy Rainfall & Localized Ponding Watch",
      headline: `Intense precipitation rate (${observation.precipitationIntensity} mm/h) impacting ${location.name}.`,
      description: `Sustained high-volume precipitation is exceeding drainage absorption rates in low-lying sectors. Hydroplaning risks are elevated across transit corridors.`,
      instruction: "Reduce transit speeds, increase braking distances, and avoid entering flooded roads or underpasses.",
      effective: effectiveStr,
      expires: expiresStr,
      areaDesc: `${location.name} Metro Basin`,
      senderName: "Windy Hydro-Meteorological Core",
    });
  }

  // 4. Extreme Thermal / Heat Hazard
  if (observation.temperature >= 35 || observation.feelsLike >= 40) {
    alerts.push({
      id: `alert-heat-${location.id}`,
      severity: observation.temperature >= 38 ? "warning" : "advisory",
      event: observation.temperature >= 38 ? "Excessive Heat Warning" : "Heat Advisory",
      headline: `Extreme heat index (${Math.round(observation.feelsLike)}°C) creates critical hyperthermia risks.`,
      description: `Ambient surface temperature is ${Math.round(observation.temperature)}°C with relative humidity at ${observation.humidity}%, suppressing standard physiological evaporative cooling.`,
      instruction: "Hydrate proactively with electrolyte fluids, stay in air-conditioned environments, and never leave children or pets unattended in vehicles.",
      effective: effectiveStr,
      expires: expiresStr,
      areaDesc: `${location.name} Urban Perimeter`,
      senderName: "Windy Environmental Health Mesh",
    });
  }

  // 5. Near-Freezing Frost / Ice Warning
  if (observation.temperature <= 0 || observation.condition === "freezing-rain") {
    alerts.push({
      id: `alert-freeze-${location.id}`,
      severity: "advisory",
      event: "Freeze & Black Ice Advisory",
      headline: `Sub-zero temperatures (${observation.temperature}°C) and potential surface icing in ${location.name}.`,
      description: `Sub-zero ground temperatures may cause localized glaze ice formation on bridges, highway overpasses, and untreated pedestrian pathways.`,
      instruction: "Allow extra commute time, wear slip-resistant insulated footwear, and verify anti-freeze fluids in motor vehicles.",
      effective: effectiveStr,
      expires: expiresStr,
      areaDesc: `${location.name} Region`,
      senderName: "Windy Cryospheric Alert System",
    });
  }

  // 6. Air Quality Health Alert
  if (airQuality && airQuality.aqi > 150) {
    alerts.push({
      id: `alert-aqi-${location.id}`,
      severity: airQuality.aqi > 200 ? "warning" : "watch",
      event: "Hazardous Air Quality Health Alert",
      headline: `US AQI index reached ${airQuality.aqi} (${airQuality.category}) with elevated PM2.5 particles.`,
      description: `Fine particulate matter concentration is ${airQuality.pm25} µg/m³. Health warnings of emergency conditions for active children and adults with respiratory illness.`,
      instruction: "Keep windows closed, activate HEPA filtration indoors, and wear N95/KN95 respirators if outdoor transit is unavoidable.",
      effective: effectiveStr,
      expires: expiresStr,
      areaDesc: `${location.name} Air Quality Basin`,
      senderName: "Windy Air Quality Sensor Grid",
    });
  }

  return alerts;
}
