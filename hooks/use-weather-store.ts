import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { TemperatureUnit, WindSpeedUnit, PressureUnit, WeatherLocation } from "@/types/weather";

interface WeatherState {
  // Unit & Language preferences
  tempUnit: TemperatureUnit;
  windSpeedUnit: WindSpeedUnit;
  pressureUnit: PressureUnit;
  language: "en" | "hi";
  setTempUnit: (unit: TemperatureUnit) => void;
  setWindSpeedUnit: (unit: WindSpeedUnit) => void;
  setPressureUnit: (unit: PressureUnit) => void;
  toggleTempUnit: () => void;
  setLanguage: (lang: "en" | "hi") => void;
  toggleLanguage: () => void;

  // Active Location & Navigation
  activeLocation: WeatherLocation;
  setActiveLocation: (location: WeatherLocation) => void;
  homeLocation: WeatherLocation | null;
  setHomeLocation: (location: WeatherLocation | null) => void;
  favoriteLocations: WeatherLocation[];
  addFavoriteLocation: (location: WeatherLocation) => void;
  removeFavoriteLocation: (locationId: string) => void;

  // UI state
  activeTab: "overview" | "forecast" | "radar" | "alerts" | "recommendations";
  setActiveTab: (tab: "overview" | "forecast" | "radar" | "alerts" | "recommendations") => void;
  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;

  // Alert filters
  dismissedAlertIds: string[];
  dismissAlert: (id: string) => void;
}

// Default benchmark locations
export const DEFAULT_LOCATIONS: WeatherLocation[] = [
  {
    id: "loc-indore",
    name: "Indore",
    region: "Madhya Pradesh",
    country: "India",
    lat: 22.7196,
    lon: 75.8577,
    elevation: 553,
    timezone: "Asia/Kolkata",
    isHyperlocalAvailable: true,
  },
  {
    id: "loc-zurich",
    name: "Zurich",
    region: "Zurich Canton",
    country: "Switzerland",
    lat: 47.3769,
    lon: 8.5417,
    elevation: 408,
    timezone: "Europe/Zurich",
    isHyperlocalAvailable: true,
  },
  {
    id: "loc-tokyo",
    name: "Tokyo",
    region: "Kanto",
    country: "Japan",
    lat: 35.6762,
    lon: 139.6503,
    elevation: 40,
    timezone: "Asia/Tokyo",
    isHyperlocalAvailable: true,
  },
  {
    id: "loc-san-francisco",
    name: "San Francisco",
    region: "California",
    country: "United States",
    lat: 37.7749,
    lon: -122.4194,
    elevation: 16,
    timezone: "America/Los_Angeles",
    isHyperlocalAvailable: true,
  },
];

export const useWeatherStore = create<WeatherState>()(
  persist(
    (set) => ({
      tempUnit: "celsius",
      windSpeedUnit: "kmh",
      pressureUnit: "hpa",
      language: "en",
      setTempUnit: (unit) => set({ tempUnit: unit }),
      setWindSpeedUnit: (unit) => set({ windSpeedUnit: unit }),
      setPressureUnit: (unit) => set({ pressureUnit: unit }),
      toggleTempUnit: () =>
        set((state) => ({
          tempUnit: state.tempUnit === "celsius" ? "fahrenheit" : "celsius",
        })),
      setLanguage: (language) => set({ language }),
      toggleLanguage: () =>
        set((state) => ({
          language: state.language === "en" ? "hi" : "en",
        })),

      activeLocation: DEFAULT_LOCATIONS[0],
      setActiveLocation: (location) => set({ activeLocation: location }),
      homeLocation: null,
      setHomeLocation: (location) =>
        set((state) => ({
          homeLocation: location,
          activeLocation: location ?? state.activeLocation,
        })),
      favoriteLocations: DEFAULT_LOCATIONS,
      addFavoriteLocation: (location) =>
        set((state) => ({
          favoriteLocations: state.favoriteLocations.some((l) => l.id === location.id)
            ? state.favoriteLocations
            : [...state.favoriteLocations, location],
        })),
      removeFavoriteLocation: (locationId) =>
        set((state) => ({
          favoriteLocations: state.favoriteLocations.filter((l) => l.id !== locationId),
        })),

      activeTab: "overview",
      setActiveTab: (tab) => set({ activeTab: tab }),
      isSearchOpen: false,
      setIsSearchOpen: (open) => set({ isSearchOpen: open }),

      dismissedAlertIds: [],
      dismissAlert: (id) =>
        set((state) => ({
          dismissedAlertIds: [...state.dismissedAlertIds, id],
        })),
    }),
    {
      name: "atmosphere-iq-preferences",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        tempUnit: state.tempUnit,
        windSpeedUnit: state.windSpeedUnit,
        pressureUnit: state.pressureUnit,
        language: state.language,
        activeLocation: state.activeLocation,
        homeLocation: state.homeLocation,
        favoriteLocations: state.favoriteLocations,
        dismissedAlertIds: state.dismissedAlertIds,
      }),
      onRehydrateStorage: () => (state) => {
        if (state?.homeLocation) {
          state.setActiveLocation(state.homeLocation);
        }
      },
    }
  )
);
