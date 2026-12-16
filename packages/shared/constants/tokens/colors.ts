export const colors = {
  prim: "rgb(248, 243, 248)",
  thunder: "rgb(63, 50, 61)",
  leather: "rgb(150, 116, 89)",
  aluminium: "rgb(166, 168, 177)",
  careysPink: "rgb(215, 166, 165)",
  frenchPink: "rgb(255, 110, 154)",
  shilo: "rgb(232, 181, 176)",
  silverSand: "rgb(199, 201, 204)",
  roseFog: "rgb(234, 192, 197)",
  bareBlush: "rgb(212, 169, 157)",
  bareBlush50: "rgba(212, 169, 157, 0.5)",
  deluge: "rgb(124, 92, 156)",
  delugeLight: "rgb(134, 102, 166)",
  purple: "rgba(168, 85, 247, 0.5)",
  lightPurple: "rgb(109, 40, 217)",
  ube: "rgb(139, 127, 188)",
  ube50: "rgba(139, 127, 188, 0.5)",
  black: "rgb(0, 0, 0)",
  black87: "rgba(0, 0, 0, 0.87)",
  white: "rgb(255, 255, 255)",
  white02: "rgba(255, 255, 255, 0.2)",
  white05: "rgba(255, 255, 255, 0.05)",
  white50: "rgba(255, 255, 255, 0.5)",
  white65: "rgba(255, 255, 255, 0.65)",
  white80: "rgba(255, 255, 255, 0.8)",
  ghostWhite: "rgb(250,247,252)",
  lightBlue: "rgb(107, 78, 255)",
  graniteGray: "rgb(102, 102, 102)",
  gray: "rgb(128, 128, 128)",
  // Dark gradient colors
  midnightBlue: "#1a1a2e",
  darkNavy: "#16213e",
  deepCharcoal: "#0f0f23",
  // Category variant palette
  parchment: "rgb(245, 240, 230)",
  parchmentDeep: "rgb(232, 222, 200)",
  linen: "rgb(242, 232, 220)",
  tannin: "rgb(107, 74, 42)",
  mistLavender: "rgb(244, 240, 248)",
  sageMist: "rgb(234, 239, 227)",
  sage: "rgb(184, 201, 168)",
  forest: "rgb(59, 90, 44)",
  peachVeil: "rgb(245, 232, 224)",
  terracotta: "rgb(139, 74, 42)",
  mustardCream: "rgb(240, 232, 212)",
  mustard: "rgb(212, 184, 90)",
  goldOlive: "rgb(107, 90, 26)",
  skyMist: "rgb(224, 232, 240)",
  skyDust: "rgb(168, 196, 216)",
  deepHorizon: "rgb(42, 74, 107)",
  // Explore screen tokens (Material Design 3 naming)
  primary: "rgb(102, 83, 130)", // Similar to deluge but distinct
  background: "rgb(252, 249, 246)",
  onSurface: "rgb(28, 28, 26)",
  onSurfaceVariant: "rgb(74, 69, 78)",
  surfaceContainerLow: "rgb(246, 243, 240)",
  surfaceContainer: "rgb(240, 237, 234)",
  surfaceContainerHighest: "rgb(229, 226, 223)",
  outlineVariant: "rgb(203, 196, 207)",
  primaryFixed: "rgb(236, 220, 255)",
  tertiary: "rgb(145, 70, 58)",
  success: "rgb(45, 106, 79)",
} as const;

// Semantic color names for easier usage
export const theme = {
  primary: colors.prim,
  secondary: colors.deluge,
  accent: colors.careysPink,
  background: colors.prim,
  surface: colors.silverSand,
  text: {
    primary: colors.thunder,
    secondary: colors.leather,
    muted: colors.aluminium,
    black: colors.black,
    white: colors.white,
  },
  border: colors.silverSand,
  highlight: colors.roseFog,
  warning: colors.shilo,
} as const;

// Type definitions for TypeScript support
export type ColorName = keyof typeof colors;
export type ThemeColorName = keyof typeof theme;

export default colors;
