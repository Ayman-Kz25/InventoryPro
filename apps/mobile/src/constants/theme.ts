export const lightColors = {
  // Brand
  primary: "#8065A8",
  primaryDark: "#684F8D",
  navy: "#342B43",
  navyLight: "#51445F",

  // Backgrounds
  background: "#FAF8FC",
  surface: "#FFFFFF",
  surfaceSecondary: "#F1EDF7",

  // Typography
  text: "#30283A",
  textSecondary: "#62596D",
  textMuted: "#8A8194",
  textOnDark: "#FFFFFF",

  // Borders
  border: "#E5DEEB",

  // Pastel accents
  accent: "#E9DDF5",
  accentDark: "#A58BC5",
  accentBackground: "#F2ECF8",

  // Success only
  success: "#34764C",
  successBackground: "#E6F3E9",

  // Warning
  warning: "#8B7028",
  warningBackground: "#FAF2D5",

  // Errors
  danger: "#B94D59",
  dangerBackground: "#FBEAEC",
};

export const darkColors = {
  // Brand
  primary: "#B69BD8",
  primaryDark: "#9677C0",
  navy: "#171321",
  navyLight: "#282235",

  // Backgrounds
  background: "#17151D",
  surface: "#211E29",
  surfaceSecondary: "#2B2636",

  // Typography
  text: "#F4F0F8",
  textSecondary: "#CEC5D8",
  textMuted: "#A69BAF",
  textOnDark: "#FFFFFF",

  // Borders
  border: "#40394B",

  // Pastel accents
  accent: "#55466A",
  accentDark: "#C4AFE0",
  accentBackground: "#332A40",

  // Success only
  success: "#83C997",
  successBackground: "#253D2D",

  // Warning
  warning: "#E5CB78",
  warningBackground: "#443B25",

  // Errors
  danger: "#F08C98",
  dangerBackground: "#45282F",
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
