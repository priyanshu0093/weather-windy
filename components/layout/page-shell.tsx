"use client";

import * as React from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { WeatherConditionType } from "@/types/weather";
import { WEATHER_BACKDROPS } from "@/lib/constants";
import { Header } from "./header";
import { Footer } from "./footer";
import { cn } from "@/lib/utils";

interface PageShellProps {
  children: React.ReactNode;
  condition?: WeatherConditionType;
  className?: string;
  showFooter?: boolean;
}

export function PageShell({
  children,
  condition = "clear-day",
  className,
  showFooter = true,
}: PageShellProps) {
  const backdrop = WEATHER_BACKDROPS[condition] || WEATHER_BACKDROPS["clear-day"];

  return (
    <div className="relative min-h-screen flex flex-col overflow-x-clip selection:bg-primary/20">
      {/* Dynamic atmospheric landscape photography (GPU-friendly blur on static layer) */}
      <div className="fixed inset-0 pointer-events-none -z-20 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={backdrop.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="relative w-full h-full"
          >
            <Image
              src={backdrop.imageUrl}
              alt={backdrop.title}
              fill
              priority
              quality={75}
              sizes="100vw"
              className="object-cover object-center blur-md scale-105 transform-gpu"
            />
          </motion.div>
        </AnimatePresence>

        {/* Lightweight atmospheric scrim for crisp contrast without nested backdrop-blur lag */}
        <div className="absolute inset-0 bg-background/75 dark:bg-slate-950/80 transition-colors duration-500" />
      </div>

      {/* Floating Glass Navigation Header */}
      <Header />

      {/* Main Content Area */}
      <main className={cn("flex-1 w-full", className)}>
        {children}
      </main>

      {/* Global Footer */}
      {showFooter && <Footer />}
    </div>
  );
}
