export type TemperatureUnit = "celsius" | "fahrenheit";
export type WindSpeedUnit = "kmh" | "mph" | "ms" | "knots";
export type PressureUnit = "hpa" | "inhg" | "mmhg";
export type PrecipitationUnit = "mm" | "in";

export type WeatherConditionType =
  | "clear-day"
  | "clear-night"
  | "partly-cloudy-day"
  | "partly-cloudy-night"
  | "cloudy"
  | "overcast"
  | "mist"
  | "fog"
  | "light-rain"
  | "heavy-rain"
  | "freezing-rain"
  | "thunderstorm"
  | "snow"
  | "blizzard"
  | "windy"
  | "hail";

export type AlertSeverity = "advisory" | "watch" | "warning" | "special";

export interface WeatherAlert {
  id: string;
  severity: AlertSeverity;
  event: string;
  headline: string;
  description: string;
  instruction?: string;
  effective: string;
  expires: string;
  areaDesc: string;
  senderName: string;
}

export interface AirQuality {
  aqi: number; // 0-500 US AQI
  category: "Good" | "Moderate" | "Unhealthy for Sensitive Groups" | "Unhealthy" | "Very Unhealthy" | "Hazardous";
  dominantPollutant: "pm25" | "pm10" | "o3" | "no2" | "so2" | "co";
  pm25: number; // µg/m³
  pm10: number; // µg/m³
  o3: number;   // ppb
  no2: number;  // ppb
}

export interface HyperlocalObservation {
  temperature: number;
  feelsLike: number;
  dewPoint: number;
  humidity: number;
  pressure: number;
  uvIndex: number;
  uvCategory: "Low" | "Moderate" | "High" | "Very High" | "Extreme";
  windSpeed: number;
  windGust: number;
  windDirectionDegrees: number;
  windDirectionCompass: string;
  visibility: number; // km
  cloudCover: number; // percentage
  precipitationProbability: number; // percentage
  precipitationIntensity: number; // mm/h
  condition: WeatherConditionType;
  conditionLabel: string;
  timestamp: string;
  stationDistanceKm: number;
  stationConfidenceScore: number; // 0 - 100
}

export interface HourlyForecast {
  time: string;
  temperature: number;
  feelsLike: number;
  condition: WeatherConditionType;
  conditionLabel: string;
  precipitationProbability: number;
  windSpeed: number;
  uvIndex: number;
}

export interface DailyForecast {
  date: string;
  dayOfWeek: string;
  minTemp: number;
  maxTemp: number;
  condition: WeatherConditionType;
  conditionLabel: string;
  precipitationProbability: number;
  uvMax: number;
  windMax: number;
  sunrise: string;
  sunset: string;
  summary: string;
}

export interface WeatherRecommendation {
  id: string;
  category: "outdoor" | "aviation" | "commute" | "health" | "energy" | "agriculture";
  title: string;
  status: "optimal" | "moderate" | "caution" | "critical";
  summary: string;
  actionItems: string[];
}

export interface LocationCoordinates {
  lat: number;
  lon: number;
}

export interface WeatherLocation {
  id: string;
  name: string;
  district?: string;
  region: string;
  country: string;
  lat: number;
  lon: number;
  elevation: number; // meters
  timezone: string;
  isHyperlocalAvailable: boolean;
}

export interface WeatherIntelligenceData {
  location: WeatherLocation;
  current: HyperlocalObservation;
  hourly: HourlyForecast[];
  daily: DailyForecast[];
  airQuality?: AirQuality;
  alerts: WeatherAlert[];
  recommendations: WeatherRecommendation[];
  lastUpdated: string;
}
