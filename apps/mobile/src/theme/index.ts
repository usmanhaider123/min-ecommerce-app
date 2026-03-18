// ──────────────────────────────────────────────────────────────
// src/theme/index.ts
// Centralised design tokens. Every component references these
// instead of hard-coding colours, spacing, or font sizes.
// ──────────────────────────────────────────────────────────────

export const colors = {
  // Brand
  primary: "#2563EB",       // blue-600
  primaryDark: "#1D4ED8",   // blue-700
  primaryLight: "#DBEAFE",  // blue-100

  // Neutrals
  background: "#FFFFFF",
  surface: "#F8FAFC",       // slate-50
  border: "#E2E8F0",        // slate-200
  borderFocused: "#2563EB",

  // Text
  text: "#0F172A",          // slate-900
  textSecondary: "#64748B", // slate-500
  textMuted: "#94A3B8",     // slate-400
  textInverse: "#FFFFFF",

  // Status
  success: "#16A34A",       // green-600
  successLight: "#DCFCE7",  // green-100
  warning: "#D97706",       // amber-600
  warningLight: "#FEF3C7",  // amber-100
  error: "#DC2626",         // red-600
  errorLight: "#FEE2E2",    // red-100

  // Overlay
  backdrop: "rgba(0, 0, 0, 0.5)",
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const fontSize = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 20,
  xxl: 24,
  xxxl: 30,
} as const;

export const radius = {
  sm: 6,
  md: 8,
  lg: 12,
  xl: 16,
  full: 9999,
} as const;
