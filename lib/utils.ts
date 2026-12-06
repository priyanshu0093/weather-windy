import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatLocationName(location: { name: string; district?: string }): string {
  if (location.district && location.district.toLowerCase() !== location.name.toLowerCase()) {
    return `${location.name} (${location.district})`;
  }
  return location.name;
}
