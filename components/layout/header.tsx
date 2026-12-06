"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import {
  Search,
  Sun,
  Moon,
  MapPin,
  Menu,
  X,
  Globe2,
  BrainCircuit,
  CloudSun,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useWeatherStore } from "@/hooks/use-weather-store";
import { useMounted } from "@/hooks/use-mounted";
import { cn, formatLocationName } from "@/lib/utils";
import { getTranslations } from "@/lib/i18n";

export function Header() {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const mounted = useMounted();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  const {
    tempUnit,
    toggleTempUnit,
    language,
    setLanguage,
    activeLocation,
    setIsSearchOpen,
  } = useWeatherStore();

  const t = getTranslations(language);

  const navItems = [
    { label: t.navWeather, href: "/", icon: CloudSun },
    { label: t.navExplore, href: "/explore", icon: Globe2 },
    { label: t.navIntelligence, href: "/intelligence", icon: BrainCircuit },
  ];

  return (
    <header className="sticky top-0 z-50 w-full transition-all duration-200">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-3 pb-2">
        <div className="glass-panel rounded-2xl sm:rounded-3xl px-3 sm:px-6 py-2.5 flex items-center justify-between gap-2 sm:gap-4 border border-white/20 dark:border-white/10 shadow-sm backdrop-blur-xl">
          {/* Brand & Location Indicator */}
          <div className="flex items-center gap-3 sm:gap-6">
            <Link
              href="/"
              className="flex items-center gap-2.5 group select-none transition-opacity hover:opacity-90"
            >
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl overflow-hidden shadow-xs group-hover:scale-105 transition-transform shrink-0 border border-white/20">
                <Image
                  src="/images/windy-logo.jpg"
                  alt="Windy logo"
                  width={36}
                  height={36}
                  className="w-full h-full object-cover"
                  priority
                />
              </div>
              <span className="font-semibold text-base sm:text-lg tracking-tight text-foreground leading-none">
                Windy
              </span>
            </Link>

            {/* Desktop Navigation Links */}
            <nav className="hidden md:flex items-center gap-1 pl-2">
              {navItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "px-3 py-1.5 rounded-xl text-xs font-medium transition-colors flex items-center gap-1.5",
                      isActive
                        ? "bg-foreground/10 text-foreground font-semibold"
                        : "text-muted-foreground hover:text-foreground hover:bg-foreground/5"
                    )}
                  >
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Quick Location Search Button */}
          <div className="flex-1 max-w-xs hidden xl:block">
            <button
              onClick={() => setIsSearchOpen(true)}
              className="w-full flex items-center justify-between px-3.5 py-1.5 rounded-xl glass-panel-subtle text-xs text-muted-foreground hover:text-foreground hover:bg-white/40 dark:hover:bg-slate-800/40 border border-white/10 transition-colors"
            >
              <div className="flex items-center gap-2 truncate">
                <Search className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">
                  {formatLocationName(activeLocation)}, {activeLocation.country}
                </span>
              </div>
              <kbd className="text-[10px] bg-foreground/5 px-1.5 py-0.5 rounded text-muted-foreground border border-foreground/10 font-mono ml-2">
                ⌘K
              </kbd>
            </button>
          </div>

          {/* Action Utilities */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Search Location Button (tablet/mobile and standard) */}
            <Button
              variant="glassSubtle"
              size="sm"
              className="hidden sm:inline-flex xl:hidden rounded-xl h-8 px-2.5 text-xs gap-1.5"
              onClick={() => setIsSearchOpen(true)}
              aria-label="Search location"
            >
              <MapPin className="w-3.5 h-3.5 text-primary" />
              <span className="max-w-[140px] truncate">{formatLocationName(activeLocation)}</span>
            </Button>

            <Button
              variant="glassSubtle"
              size="icon"
              className="sm:hidden h-8 w-8 rounded-xl"
              onClick={() => setIsSearchOpen(true)}
              aria-label="Search location"
            >
              <Search className="w-4 h-4" />
            </Button>

            {/* Mobile compact Language & Unit toggles */}
            <Button
              variant="glassSubtle"
              size="icon"
              className="sm:hidden h-8 w-8 rounded-xl text-xs font-semibold"
              onClick={() => setLanguage(language === "en" ? "hi" : "en")}
              aria-label="Toggle language"
            >
              {language === "en" ? "EN" : "हिं"}
            </Button>

            <Button
              variant="glassSubtle"
              size="icon"
              className="sm:hidden h-8 w-8 rounded-xl text-xs font-semibold"
              onClick={toggleTempUnit}
              aria-label="Toggle temperature unit"
            >
              {tempUnit === "celsius" ? "°C" : "°F"}
            </Button>

            {/* Desktop/Tablet Language Toggle (EN / HI) */}
            <div
              className="hidden sm:inline-flex rounded-xl glass-panel-subtle p-0.5 border border-white/10"
              role="group"
              aria-label="Language"
            >
              <button
                onClick={() => setLanguage("en")}
                className={cn(
                  "px-2 py-0.5 rounded-lg text-xs font-semibold transition-all",
                  language === "en"
                    ? "bg-background/90 text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                EN
              </button>
              <button
                onClick={() => setLanguage("hi")}
                className={cn(
                  "px-2 py-0.5 rounded-lg text-xs font-semibold transition-all",
                  language === "hi"
                    ? "bg-background/90 text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                हिं
              </button>
            </div>

            {/* Desktop/Tablet Temperature Unit Segmented Toggle */}
            <div className="hidden sm:inline-flex rounded-xl glass-panel-subtle p-0.5 border border-white/10">
              <button
                onClick={() => tempUnit !== "celsius" && toggleTempUnit()}
                className={cn(
                  "px-2 py-0.5 rounded-lg text-xs font-semibold transition-all",
                  tempUnit === "celsius"
                    ? "bg-background/90 text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                °C
              </button>
              <button
                onClick={() => tempUnit !== "fahrenheit" && toggleTempUnit()}
                className={cn(
                  "px-2 py-0.5 rounded-lg text-xs font-semibold transition-all",
                  tempUnit === "fahrenheit"
                    ? "bg-background/90 text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                °F
              </button>
            </div>

            {/* Theme Toggle */}
            {mounted && (
              <Button
                variant="glassSubtle"
                size="icon"
                className="h-8 w-8 rounded-xl"
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                aria-label="Toggle theme"
              >
                {theme === "dark" ? (
                  <Sun className="w-4 h-4 text-amber-400" />
                ) : (
                  <Moon className="w-4 h-4 text-slate-700" />
                )}
              </Button>
            )}

            {/* Mobile Navigation Menu Toggle */}
            <Button
              variant="glassSubtle"
              size="icon"
              className="md:hidden h-8 w-8 rounded-xl"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label="Toggle mobile menu"
            >
              {isMobileMenuOpen ? (
                <X className="w-4 h-4" />
              ) : (
                <Menu className="w-4 h-4" />
              )}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="md:hidden mt-2 glass-panel rounded-2xl p-3 border border-white/20 dark:border-white/10 shadow-lg space-y-1"
            >
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={cn(
                      "flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors",
                      isActive
                        ? "bg-primary/15 text-primary font-semibold"
                        : "text-foreground/80 hover:bg-foreground/5 hover:text-foreground"
                    )}
                  >
                    <Icon className="w-4 h-4 text-primary" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}

              <div className="pt-2 border-t border-border/30">
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    setIsSearchOpen(true);
                  }}
                  className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl glass-panel-subtle text-xs text-foreground/90 font-medium"
                >
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-primary" />
                    <span>Station: {formatLocationName(activeLocation)}, {activeLocation.country}</span>
                  </div>
                  <span className="text-[11px] text-primary font-semibold">Change</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
