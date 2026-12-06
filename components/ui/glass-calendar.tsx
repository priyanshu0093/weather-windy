"use client";

import * as React from "react";
import { Plus, Edit2, ChevronLeft, ChevronRight } from "lucide-react";
import {
  format,
  addMonths,
  subMonths,
  isSameDay,
  isToday,
  getDate,
  getDay,
  getDaysInMonth,
  startOfMonth,
} from "date-fns";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface Day {
  date: Date;
  isToday: boolean;
  isSelected: boolean;
}

interface GlassCalendarProps extends React.HTMLAttributes<HTMLDivElement> {
  selectedDate?: Date;
  onDateSelect?: (date: Date) => void;
  className?: string;
}

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];

export const GlassCalendar = React.forwardRef<HTMLDivElement, GlassCalendarProps>(
  ({ className, selectedDate: propSelectedDate, onDateSelect, ...props }, ref) => {
    const [currentMonth, setCurrentMonth] = React.useState(propSelectedDate || new Date());
    const [internalSelectedDate, setInternalSelectedDate] = React.useState(propSelectedDate || new Date());
    const selectedDate = propSelectedDate || internalSelectedDate;

    const { leadingEmptyCount, monthDays } = React.useMemo(() => {
      const start = startOfMonth(currentMonth);
      const totalDays = getDaysInMonth(currentMonth);
      const leading = getDay(start); // 0 (Sun) - 6 (Sat)
      const days: Day[] = [];
      for (let i = 0; i < totalDays; i++) {
        const date = new Date(start.getFullYear(), start.getMonth(), i + 1);
        days.push({
          date,
          isToday: isToday(date),
          isSelected: isSameDay(date, selectedDate),
        });
      }
      return { leadingEmptyCount: leading, monthDays: days };
    }, [currentMonth, selectedDate]);

    const handleDateClick = (date: Date) => {
      setInternalSelectedDate(date);
      onDateSelect?.(date);
    };

    const handlePrevMonth = () => {
      setCurrentMonth(subMonths(currentMonth, 1));
    };

    const handleNextMonth = () => {
      setCurrentMonth(addMonths(currentMonth, 1));
    };

    return (
      <div
        ref={ref}
        className={cn(
          "w-full max-w-[380px] rounded-3xl p-5 shadow-2xl overflow-hidden",
          "glass-panel border border-white/20 dark:border-white/10",
          "text-foreground font-sans",
          className
        )}
        {...props}
      >
        {/* Header: Tabs */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-1 rounded-lg bg-foreground/10 p-1">
            <button
              type="button"
              className="rounded-md bg-background px-4 py-1 text-xs font-bold text-foreground shadow-sm"
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => {
                const today = new Date();
                setCurrentMonth(today);
                handleDateClick(today);
              }}
              className="rounded-md px-3 py-1 text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground"
            >
              Today
            </button>
          </div>
        </div>

        {/* Date Display and Navigation */}
        <div className="my-5 flex items-center justify-between">
          <motion.p
            key={format(currentMonth, "MMMM-yyyy")}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="text-3xl font-bold tracking-tight"
          >
            {format(currentMonth, "MMMM")}
            <span className="text-base font-normal text-muted-foreground ml-2">
              {format(currentMonth, "yyyy")}
            </span>
          </motion.p>
          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={handlePrevMonth}
              className="p-1.5 rounded-full text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground"
              aria-label="Previous month"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={handleNextMonth}
              className="p-1.5 rounded-full text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground"
              aria-label="Next month"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Full Monthly 7-Column Calendar Grid */}
        <div className="space-y-2">
          <div className="grid grid-cols-7 text-center">
            {WEEKDAYS.map((weekday, idx) => (
              <span key={idx} className="text-xs font-bold text-muted-foreground py-1">
                {weekday}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-y-1.5 text-center">
            {Array.from({ length: leadingEmptyCount }).map((_, idx) => (
              <div key={`empty-${idx}`} className="h-9" />
            ))}

            {monthDays.map((day) => (
              <div
                key={format(day.date, "yyyy-MM-dd")}
                className="flex items-center justify-center"
              >
                <button
                  type="button"
                  onClick={() => handleDateClick(day.date)}
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold transition-all duration-200 relative",
                    day.isSelected
                      ? "bg-gradient-to-br from-pink-500 to-orange-400 text-white shadow-lg"
                      : "hover:bg-foreground/10 text-foreground"
                  )}
                >
                  {day.isToday && !day.isSelected && (
                    <span className="absolute bottom-1 h-1 w-1 rounded-full bg-pink-500" />
                  )}
                  {getDate(day.date)}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Divider */}
        <div className="mt-5 h-px bg-border/50" />

        {/* Footer Actions */}
        <div className="mt-4 flex items-center justify-between space-x-4">
          <span className="flex items-center space-x-2 text-xs font-medium text-muted-foreground">
            <Edit2 className="h-3.5 w-3.5" />
            <span>{format(selectedDate, "EEE, MMM d")}</span>
          </span>
          <button
            type="button"
            onClick={() => {
              const today = new Date();
              setCurrentMonth(today);
              handleDateClick(today);
            }}
            className="flex items-center space-x-1.5 rounded-lg bg-foreground/10 px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:bg-foreground/15"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Jump to Today</span>
          </button>
        </div>
      </div>
    );
  }
);

GlassCalendar.displayName = "GlassCalendar";
