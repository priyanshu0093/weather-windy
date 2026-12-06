"use client";

import * as React from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { Globe2, ArrowLeft, MapPin } from "lucide-react";
import { PageShell } from "@/components/layout/page-shell";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { GlobeWeather } from "@/components/ui/cobe-globe-weather";
import { LocationSearchModal } from "@/components/weather/location-search-modal";
import { useWeatherStore } from "@/hooks/use-weather-store";
import { useWeatherQuery } from "@/hooks/use-weather-query";
import { convertTemp } from "@/lib/api/weather";
import { containerVariants, itemFadeUp } from "@/lib/animations";
import { formatLocationName } from "@/lib/utils";
import type { MapMarkerItem, MapSearchResult } from "@/components/ui/interactive-map";

const AdvancedMap = dynamic(
  () => import("@/components/ui/interactive-map").then((mod) => mod.AdvancedMap),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[420px] sm:h-[500px] rounded-3xl glass-panel flex items-center justify-center text-xs sm:text-sm text-muted-foreground">
        Loading interactive map...
      </div>
    ),
  }
);

export default function ExplorePage() {
  const { activeLocation, setActiveLocation, setIsSearchOpen, tempUnit, language } =
    useWeatherStore();
  const { data: weather } = useWeatherQuery();
  const isFahrenheit = tempUnit === "fahrenheit";

  const activeMarkers: MapMarkerItem[] = React.useMemo(() => {
    const tempText = weather
      ? `${convertTemp(weather.current.temperature, isFahrenheit)}° • ${weather.current.conditionLabel}`
      : "Tracking active location";

    return [
      {
        id: activeLocation.id,
        position: [activeLocation.lat, activeLocation.lon],
        color: "blue",
        size: "large",
        popup: {
          title: formatLocationName(activeLocation),
          content: tempText,
        },
      },
    ];
  }, [activeLocation, weather, isFahrenheit]);

  const handleMapLocationSelect = React.useCallback(
    (result: MapSearchResult) => {
      setActiveLocation({
        id: `map-${result.latLng[0].toFixed(3)}-${result.latLng[1].toFixed(3)}`,
        name: result.name,
        district: result.district,
        region: result.region || "",
        country: result.country || "",
        lat: result.latLng[0],
        lon: result.latLng[1],
        elevation: 0,
        timezone: "auto",
        isHyperlocalAvailable: true,
      });
    },
    [setActiveLocation]
  );

  return (
    <PageShell condition={weather?.current.condition || "clear-day"}>
      <Container className="py-6 sm:py-10 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link href="/">
            <Button variant="glassSubtle" size="sm" className="rounded-xl gap-1.5">
              <ArrowLeft className="w-4 h-4" />
              <span>{language === "hi" ? "मौसम पर वापस जाएं" : "Back to Weather"}</span>
            </Button>
          </Link>

          <Button
            variant="glass"
            size="sm"
            onClick={() => setIsSearchOpen(true)}
            className="rounded-xl gap-2 text-xs"
          >
            <MapPin className="w-3.5 h-3.5 text-primary" />
            <span>
              {formatLocationName(activeLocation)}, {activeLocation.country}
            </span>
          </Button>
        </div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="space-y-8"
        >
          <motion.div variants={itemFadeUp} className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-primary/10 text-primary">
              <Globe2 className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-4xl font-semibold tracking-tight text-foreground">
                {language === "hi" ? "वैश्विक मौसम एक्सप्लोरर" : "Global Weather Explorer"}
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground">
                {language === "hi"
                  ? "लाइव मौसम देखने के लिए ग्लोब घुमाएं या मैप पर अपनी लोकेशन ट्रैक करें।"
                  : "Drag the globe or track your searched location on the interactive map."}
              </p>
            </div>
          </motion.div>

          <motion.div variants={itemFadeUp}>
            <GlobeWeather />
          </motion.div>

          {/* Interactive Location Tracking Map */}
          <motion.div variants={itemFadeUp} className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 px-1">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-primary/10 text-primary shrink-0">
                  <MapPin className="w-4 h-4" />
                </div>
                <h2 className="text-base sm:text-lg font-semibold tracking-tight text-foreground">
                  {language === "hi" ? "लाइव लोकेशन मैप" : "Interactive Location Tracker"}
                </h2>
              </div>
              <span className="text-xs text-muted-foreground pl-8 sm:pl-0 truncate">
                {formatLocationName(activeLocation)}
              </span>
            </div>

            <div className="glass-panel rounded-3xl p-2 sm:p-3 border border-white/20 dark:border-white/10">
              <AdvancedMap
                center={[activeLocation.lat, activeLocation.lon]}
                zoom={11}
                markers={activeMarkers}
                onLocationSelect={handleMapLocationSelect}
                enableClustering={false}
                enableSearch={true}
                enableControls={true}
                className="w-full h-[380px] sm:h-[480px]"
                style={{ width: "100%" }}
              />
            </div>
          </motion.div>
        </motion.div>
      </Container>
      <LocationSearchModal />
    </PageShell>
  );
}
