"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, MapPin, X, Check, Navigation, Loader2, Bookmark, Trash2, Home } from "lucide-react";
import { useWeatherStore, DEFAULT_LOCATIONS } from "@/hooks/use-weather-store";
import { searchWorldwideLocations } from "@/lib/api/weather";
import { WeatherLocation } from "@/types/weather";
import { cn } from "@/lib/utils";

const GLOBAL_BENCHMARK_LOCATIONS: WeatherLocation[] = [
  ...DEFAULT_LOCATIONS,
  {
    id: "loc-london",
    name: "London",
    region: "Greater London",
    country: "United Kingdom",
    lat: 51.5074,
    lon: -0.1278,
    elevation: 25,
    timezone: "Europe/London",
    isHyperlocalAvailable: true,
  },
  {
    id: "loc-new-york",
    name: "New York",
    region: "New York",
    country: "United States",
    lat: 40.7128,
    lon: -74.006,
    elevation: 10,
    timezone: "America/New_York",
    isHyperlocalAvailable: true,
  },
  {
    id: "loc-paris",
    name: "Paris",
    region: "Île-de-France",
    country: "France",
    lat: 48.8566,
    lon: 2.3522,
    elevation: 35,
    timezone: "Europe/Paris",
    isHyperlocalAvailable: true,
  },
  {
    id: "loc-sydney",
    name: "Sydney",
    region: "New South Wales",
    country: "Australia",
    lat: -33.8688,
    lon: 151.2093,
    elevation: 19,
    timezone: "Australia/Sydney",
    isHyperlocalAvailable: true,
  },
  {
    id: "loc-singapore",
    name: "Singapore",
    region: "Central",
    country: "Singapore",
    lat: 1.3521,
    lon: 103.8198,
    elevation: 15,
    timezone: "Asia/Singapore",
    isHyperlocalAvailable: true,
  },
];

export function LocationSearchModal() {
  const {
    isSearchOpen,
    setIsSearchOpen,
    activeLocation,
    setActiveLocation,
    homeLocation,
    setHomeLocation,
    favoriteLocations,
    addFavoriteLocation,
    removeFavoriteLocation,
  } = useWeatherStore();

  const [searchQuery, setSearchQuery] = React.useState("");
  const [debouncedQuery, setDebouncedQuery] = React.useState("");
  const [searchResults, setSearchResults] = React.useState<WeatherLocation[]>([]);
  const [isSearching, setIsSearching] = React.useState(false);
  const [isLocating, setIsLocating] = React.useState(false);
  const [geoError, setGeoError] = React.useState<string | null>(null);
  const [activeTab, setActiveTab] = React.useState<"all" | "saved">("all");

  // Keyboard shortcut ⌘K / Ctrl+K and ESC
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setIsSearchOpen(true);
      }
      if (e.key === "Escape" && isSearchOpen) {
        setIsSearchOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isSearchOpen, setIsSearchOpen]);

  // Debounce the input query
  React.useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Query Open-Meteo Geocoding API when debouncedQuery changes
  React.useEffect(() => {
    const trimmed = debouncedQuery.trim();
    if (trimmed.length < 2) return;

    let isMounted = true;
    const fetchResults = async () => {
      try {
        setIsSearching(true);
        const results = await searchWorldwideLocations(trimmed);
        if (isMounted) {
          setSearchResults(results);
          setIsSearching(false);
        }
      } catch (err) {
        console.error("Search error:", err);
        if (isMounted) setIsSearching(false);
      }
    };

    fetchResults();

    return () => {
      isMounted = false;
    };
  }, [debouncedQuery]);

  const handleSelect = (loc: WeatherLocation) => {
    setActiveLocation(loc);
    addFavoriteLocation(loc);
    setIsSearchOpen(false);
    setSearchQuery("");
  };

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setGeoError("Geolocation is not supported by your browser.");
      return;
    }

    setIsLocating(true);
    setGeoError(null);

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(4));
        const lon = Number(pos.coords.longitude.toFixed(4));

        try {
          const reverseUrl = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`;
          const res = await fetch(reverseUrl);
          const data = await res.json();

          const detectedLocation: WeatherLocation = {
            id: `geo-${lat}-${lon}`,
            name: data.city || data.locality || "Current Location",
            region: data.principalSubdivision || data.countryName || "Detected",
            country: data.countryName || "Local Mesh",
            lat,
            lon,
            elevation: 20,
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "auto",
            isHyperlocalAvailable: true,
          };

          if (!homeLocation) {
            setHomeLocation(detectedLocation);
          }
          handleSelect(detectedLocation);
        } catch {
          const fallbackLocation: WeatherLocation = {
            id: `geo-${lat}-${lon}`,
            name: "Current Location",
            region: `${lat}° N, ${lon}° E`,
            country: "Local Station",
            lat,
            lon,
            elevation: 20,
            timezone: "auto",
            isHyperlocalAvailable: true,
          };
          if (!homeLocation) {
            setHomeLocation(fallbackLocation);
          }
          handleSelect(fallbackLocation);
        } finally {
          setIsLocating(false);
        }
      },
      (err) => {
        setIsLocating(false);
        if (err.code === err.PERMISSION_DENIED) {
          setGeoError("Location permission denied. You can select from world cities below.");
        } else {
          setGeoError("Unable to retrieve location. Please search manually.");
        }
      },
      { timeout: 10000, enableHighAccuracy: false }
    );
  };

  const hasSearchInput = searchQuery.trim().length >= 2;
  const displayedLocations = hasSearchInput
    ? searchResults
    : activeTab === "saved"
    ? favoriteLocations
    : GLOBAL_BENCHMARK_LOCATIONS;

  return (
    <AnimatePresence>
      {isSearchOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4">
          {/* Backdrop blur overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsSearchOpen(false)}
            className="fixed inset-0 bg-black/50 backdrop-blur-md"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -12 }}
            transition={{ type: "spring", stiffness: 400, damping: 32 }}
            className="relative w-full max-w-lg glass-panel rounded-3xl p-5 border border-white/25 dark:border-white/10 shadow-2xl backdrop-blur-2xl z-10 overflow-hidden"
          >
            {/* Search Input Bar */}
            <div className="flex items-center gap-3 pb-4 border-b border-border/40">
              <Search className="w-5 h-5 text-muted-foreground shrink-0" />
              <input
                autoFocus
                type="text"
                placeholder="Search worldwide city, station, or territory..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent text-sm sm:text-base text-foreground placeholder:text-muted-foreground focus:outline-none"
              />
              {isSearching && (
                <Loader2 className="w-4 h-4 text-muted-foreground animate-spin shrink-0" />
              )}
              <button
                onClick={() => setIsSearchOpen(false)}
                className="p-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-foreground/5"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Geolocation Button */}
            <div className="pt-3 pb-2 border-b border-border/30">
              <button
                onClick={handleUseCurrentLocation}
                disabled={isLocating}
                className="w-full flex items-center justify-between p-3 rounded-2xl glass-panel-subtle hover:bg-white/40 dark:hover:bg-slate-800/40 text-left transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-primary/10 text-primary group-hover:scale-105 transition-transform">
                    {isLocating ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Navigation className="w-4 h-4" />
                    )}
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-foreground">
                      {isLocating ? "Locating Local Sensors..." : "Use My Current Geolocation"}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Connect to nearest hyperlocal meteorological radar
                    </div>
                  </div>
                </div>
                <span className="text-xs font-semibold text-primary">GPS Radar</span>
              </button>

              {geoError && (
                <p className="text-xs text-amber-600 dark:text-amber-400 mt-2 px-2">
                  {geoError}
                </p>
              )}
            </div>

            {/* Tab switch between Global Reference and Saved Stations */}
            {!hasSearchInput && (
              <div className="flex items-center gap-2 pt-3 pb-1 px-1">
                <button
                  onClick={() => setActiveTab("all")}
                  className={cn(
                    "px-3 py-1 rounded-full text-xs font-medium transition-colors",
                    activeTab === "all"
                      ? "bg-primary text-primary-foreground font-semibold shadow-xs"
                      : "text-muted-foreground hover:text-foreground hover:bg-foreground/5"
                  )}
                >
                  Global Reference Stations
                </button>
                <button
                  onClick={() => setActiveTab("saved")}
                  className={cn(
                    "px-3 py-1 rounded-full text-xs font-medium transition-colors flex items-center gap-1",
                    activeTab === "saved"
                      ? "bg-primary text-primary-foreground font-semibold shadow-xs"
                      : "text-muted-foreground hover:text-foreground hover:bg-foreground/5"
                  )}
                >
                  <Bookmark className="w-3 h-3" />
                  <span>Saved Stations ({favoriteLocations.length})</span>
                </button>
              </div>
            )}

            {/* Benchmark / Search Results list */}
            <div className="pt-2 space-y-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground px-2">
                {hasSearchInput
                  ? `Search Results (${searchResults.length})`
                  : activeTab === "saved"
                  ? "Your Bookmarked Stations"
                  : "Reference Stations"}
              </span>

              <div className="space-y-1 mt-1 max-h-60 overflow-y-auto pr-1">
                {displayedLocations.length === 0 && !isSearching ? (
                  <div className="p-6 text-center text-xs text-muted-foreground">
                    {hasSearchInput
                      ? `No matching stations found for "${searchQuery}".`
                      : "No saved locations yet. Tap the bookmark icon on any city to save it."}
                  </div>
                ) : (
                  displayedLocations.map((loc) => {
                    const isSelected = loc.id === activeLocation.id;

                    return (
                      <div
                        key={loc.id}
                        className={cn(
                          "w-full flex items-center justify-between p-3 rounded-2xl text-left transition-all group",
                          isSelected
                            ? "bg-primary/15 text-primary border border-primary/25 shadow-xs"
                            : "hover:bg-foreground/5 text-foreground"
                        )}
                      >
                        <button
                          onClick={() => handleSelect(loc)}
                          className="flex items-center gap-3 flex-1 text-left"
                        >
                          <div className="p-2 rounded-xl bg-foreground/5 shrink-0">
                            <MapPin className="w-4 h-4 text-primary" />
                          </div>
                          <div>
                            <div className="text-sm font-medium">
                              {loc.name}
                              {loc.district &&
                              loc.district.toLowerCase() !== loc.name.toLowerCase() ? (
                                <span className="text-muted-foreground font-normal">
                                  {" "}({loc.district})
                                </span>
                              ) : null}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {loc.region ? `${loc.region}, ` : ""}{loc.country} • {loc.elevation}m ASL
                            </div>
                          </div>
                        </button>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setHomeLocation(homeLocation?.id === loc.id ? null : loc);
                              addFavoriteLocation(loc);
                            }}
                            className={cn(
                              "p-1 rounded-lg transition-colors",
                              homeLocation?.id === loc.id
                                ? "text-primary bg-primary/15"
                                : "text-muted-foreground hover:text-primary hover:bg-primary/10"
                            )}
                            title={homeLocation?.id === loc.id ? "Home location" : "Set as Home location"}
                            aria-label={homeLocation?.id === loc.id ? "Home location" : "Set as Home location"}
                          >
                            <Home className="w-3.5 h-3.5" />
                          </button>

                          {activeTab === "saved" && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                removeFavoriteLocation(loc.id);
                              }}
                              className="p-1 rounded-lg text-muted-foreground hover:text-rose-500 hover:bg-rose-500/10 transition-colors"
                              title="Remove from saved"
                              aria-label="Remove from saved"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}

                          {isSelected && (
                            <Check className="w-4 h-4 text-primary shrink-0" />
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
