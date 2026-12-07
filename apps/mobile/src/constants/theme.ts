/**
 * Theme: "Lilac & Thread"
 * A palette for a garment shop that dresses newborns through 18-year-olds,
 * boys and girls alike. No greens, browns, oranges or yellows.
 *
 * - primary: indigo-violet, deep enough for teen ranges and rich on a hero panel
 * - accent: soft lilac, sits between "pink for girls" and "blue for boys",
 *   so it reads as gentle for newborns without picking a gender
 * - background / borders: faintly lavender-tinted white
 * - warning: magenta, so low-stock alerts stand out from the purple UI
 *   and stay distinct from the red used for danger
 * - success: sky blue (instead of the usual green)
 */

export const lightColors = {
  primary: "#5B4BC4",
  primaryDark: "#4638A0",
  navy: "#221F33",
  navyLight: "#342F4A",
  background: "#F8F7FC",
  surface: "#FFFFFF",
  surfaceSecondary: "#F4F0FF",
  text: "#221F33",
  textSecondary: "#636079",
  textMuted: "#9490A8",
  textOnDark: "#FFFFFF",
  border: "#E7E4F1",
  accent: "#CDBBF5",
  accentDark: "#A98FE8",
  accentBackground: "#F0EAFE",
  success: "#1F86C8",
  successBackground: "#E6F3FC",
  warning: "#B03A9A",
  warningBackground: "#FCEBF8",
  danger: "#D83A4E",
  dangerBackground: "#FFEDEF",
};

export const darkColors = {
  primary: "#6F60D8",
  primaryDark: "#5B4BC4",
  navy: "#16141F",
  navyLight: "#25222F",
  background: "#13111A",
  surface: "#1D1A27",
  surfaceSecondary: "#261F33",
  text: "#F3F1FA",
  textSecondary: "#B7B3C8",
  textMuted: "#8A859D",
  textOnDark: "#FFFFFF",
  border: "#332F44",
  accent: "#A98FE8",
  accentDark: "#CDBBF5",
  accentBackground: "#30264A",
  success: "#5DB4EC",
  successBackground: "#1B3345",
  warning: "#E277CC",
  warningBackground: "#3D2338",
  danger: "#F27F8F",
  dangerBackground: "#40262B",
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

// Slightly rounder than before: friendlier, like a children's label
export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 22,
  full: 999,
};

export const fontSize = {
  xs: 11,
  sm: 12,
  md: 14,
  lg: 16,
  xl: 18,
  xxl: 24,
  title: 28,
};

export const theme = {
  light: lightColors,
  dark: darkColors,
  spacing,
  radius,
  fontSize,
};

export type AppColors = typeof lightColors;
