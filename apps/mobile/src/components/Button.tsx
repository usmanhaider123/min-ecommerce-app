// ──────────────────────────────────────────────────────────────
// src/components/Button.tsx
// Reusable button with variant support and loading state.
// ──────────────────────────────────────────────────────────────

import React from "react";
import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  StyleSheet,
  type ViewStyle,
  type TextStyle,
} from "react-native";
import { colors, radius, fontSize, spacing } from "../theme";

type Variant = "primary" | "secondary" | "danger" | "ghost";

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: Variant;
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
}

const variantStyles: Record<
  Variant,
  { container: ViewStyle; text: TextStyle; loaderColor: string }
> = {
  primary: {
    container: { backgroundColor: colors.primary },
    text: { color: colors.textInverse },
    loaderColor: colors.textInverse,
  },
  secondary: {
    container: {
      backgroundColor: colors.background,
      borderWidth: 1,
      borderColor: colors.border,
    },
    text: { color: colors.text },
    loaderColor: colors.text,
  },
  danger: {
    container: { backgroundColor: colors.error },
    text: { color: colors.textInverse },
    loaderColor: colors.textInverse,
  },
  ghost: {
    container: { backgroundColor: "transparent" },
    text: { color: colors.primary },
    loaderColor: colors.primary,
  },
};

export function Button({
  title,
  onPress,
  variant = "primary",
  loading = false,
  disabled = false,
  style,
}: ButtonProps) {
  const v = variantStyles[variant];
  const isDisabled = disabled || loading;

  return (
    <TouchableOpacity
      style={[
        styles.base,
        v.container,
        isDisabled && styles.disabled,
        style,
      ]}
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
    >
      {loading ? (
        <ActivityIndicator size="small" color={v.loaderColor} />
      ) : (
        <Text style={[styles.text, v.text]}>{title}</Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 48,
  },
  text: {
    fontSize: fontSize.md,
    fontWeight: "600",
  },
  disabled: {
    opacity: 0.5,
  },
});
