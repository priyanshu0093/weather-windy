"use client";

import * as React from "react";
import { APP_CONFIG } from "@/lib/constants";
import { useWeatherStore } from "@/hooks/use-weather-store";
import { getTranslations } from "@/lib/i18n";

export function Footer() {
  const { language } = useWeatherStore();
  const t = getTranslations(language);

  return (
    <footer className="w-full mt-auto py-6">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted-foreground/80">
        <p>© {new Date().getFullYear()} {APP_CONFIG.name}</p>
        <p>{t.liveWeatherBy}</p>
      </div>
    </footer>
  );
}
