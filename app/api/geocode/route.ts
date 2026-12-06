import { NextRequest, NextResponse } from "next/server";
import { WeatherLocation } from "@/types/weather";

interface OpenMeteoGeoResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  elevation?: number;
  country?: string;
  admin1?: string;
  admin2?: string;
  timezone?: string;
}

interface NominatimResult {
  place_id: number;
  lat: string;
  lon: string;
  display_name: string;
  name?: string;
  address?: {
    village?: string;
    hamlet?: string;
    town?: string;
    city?: string;
    suburb?: string;
    county?: string;
    state_district?: string;
    state?: string;
    country?: string;
  };
}

export async function GET(request: NextRequest) {
  const rawQuery = request.nextUrl.searchParams.get("q") ?? "";
  const query = rawQuery.replace(/[\x00-\x1F\x7F]/g, "").trim().slice(0, 80);
  if (query.length < 2) {
    return NextResponse.json({ results: [] });
  }

  const openMeteoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
    query
  )}&count=6&language=en&format=json`;

  const nominatimUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
    query
  )}&format=json&addressdetails=1&limit=8&accept-language=en`;

  const [omRes, nomRes] = await Promise.allSettled([
    fetch(openMeteoUrl, {
      signal: AbortSignal.timeout(5000),
      next: { revalidate: 3600 },
    }),
    fetch(nominatimUrl, {
      signal: AbortSignal.timeout(5000),
      headers: {
        "User-Agent": "Windy-WeatherPlatform/1.0 (https://windy.local)",
      },
      next: { revalidate: 3600 },
    }),
  ]);

  const combined: WeatherLocation[] = [];

  if (omRes.status === "fulfilled" && omRes.value.ok) {
    try {
      const data = await omRes.value.json();
      if (Array.isArray(data.results)) {
        for (const item of data.results as OpenMeteoGeoResult[]) {
          const district =
            item.admin2 && item.admin2.toLowerCase() !== item.name.toLowerCase()
              ? item.admin2
              : undefined;
          const regionParts = [district, item.admin1].filter(
            (v, i, arr) => v && arr.indexOf(v) === i
          );
          combined.push({
            id: `om-${item.id}`,
            name: item.name,
            district,
            region: regionParts.join(", ") || item.country || "General",
            country: item.country || "",
            lat: item.latitude,
            lon: item.longitude,
            elevation: Math.round(item.elevation ?? 0),
            timezone: item.timezone || "auto",
            isHyperlocalAvailable: true,
          });
        }
      }
    } catch {
      // Ignore parse error from Open-Meteo geocoding
    }
  }

  if (nomRes.status === "fulfilled" && nomRes.value.ok) {
    try {
      const data = await nomRes.value.json();
      if (Array.isArray(data)) {
        for (const item of data as NominatimResult[]) {
          const lat = parseFloat(item.lat);
          const lon = parseFloat(item.lon);
          if (Number.isNaN(lat) || Number.isNaN(lon)) continue;

          const addr = item.address || {};
          const primaryName =
            addr.village ||
            addr.hamlet ||
            addr.town ||
            addr.city ||
            addr.suburb ||
            item.name ||
            item.display_name.split(",")[0].trim();

          const rawDistrict = addr.state_district || addr.county;
          const district =
            rawDistrict && rawDistrict.toLowerCase() !== primaryName.toLowerCase()
              ? rawDistrict
              : undefined;
          const state = addr.state;
          const region = [district, state]
            .filter((v, i, arr) => v && v !== primaryName && arr.indexOf(v) === i)
            .join(", ");

          // Deduplicate if very close (~3km) to an existing Open-Meteo result with same name
          const existingMatch = combined.find(
            (existing) =>
              Math.abs(existing.lat - lat) < 0.03 &&
              Math.abs(existing.lon - lon) < 0.03 &&
              existing.name.toLowerCase() === primaryName.toLowerCase()
          );

          if (existingMatch) {
            if (!existingMatch.district && district) {
              existingMatch.district = district;
            }
          } else {
            combined.push({
              id: `nom-${item.place_id}`,
              name: primaryName,
              district,
              region: region || addr.country || "Region",
              country: addr.country || "",
              lat,
              lon,
              elevation: 0,
              timezone: "auto",
              isHyperlocalAvailable: true,
            });
          }
        }
      }
    } catch {
      // Ignore parse error from Nominatim
    }
  }

  return NextResponse.json({ results: combined.slice(0, 12) });
}
