"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Globe2, ArrowRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { scrollRevealVariants, scrollViewport } from "@/lib/animations";
import { useWeatherStore } from "@/hooks/use-weather-store";
import { getTranslations } from "@/lib/i18n";

export function ExplorerPreview() {
  const { language } = useWeatherStore();
  const shouldReduceMotion = useReducedMotion();
  const t = getTranslations(language);
  return (
    <motion.section
      variants={scrollRevealVariants}
      initial={shouldReduceMotion ? false : "hidden"}
      whileInView="visible"
      viewport={scrollViewport}
      className="w-full"
    >
      <Card
        variant="glass"
        className="p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border border-white/20 dark:border-white/10"
      >
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
            <Globe2 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-semibold tracking-tight text-foreground">
              {t.globalExplorer}
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground">
              {t.globalExplorerDesc}
            </p>
          </div>
        </div>

        <Link href="/explore" className="w-full sm:w-auto shrink-0">
          <Button
            variant="default"
            size="sm"
            className="w-full sm:w-auto rounded-xl gap-2 text-xs sm:text-sm font-medium"
          >
            <span>{t.openExplorer}</span>
            <ArrowRight className="w-4 h-4" />
          </Button>
        </Link>
      </Card>
    </motion.section>
  );
}
