import { WeatherConditionType } from "./weather";
export type { WeatherConditionType };

export type ThemeMode = "light" | "dark" | "system";

export interface BackdropLandscape {
  id: string;
  condition: WeatherConditionType;
  title: string;
  photographer: string;
  photographerUrl: string;
  unsplashUrl: string;
  imageUrl: string;
  gradientOverlayLight: string;
  gradientOverlayDark: string;
  accentColor: string;
}

export interface DesignTokens {
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    destructive: string;
    warning: string;
    success: string;
  };
  glass: {
    panelBg: string;
    panelBorder: string;
    specularHighlight: string;
    blurAmount: string;
    shadow: string;
  };
}
