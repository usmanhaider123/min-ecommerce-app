// ──────────────────────────────────────────────────────────────
// src/components/OrderStatusTracker.tsx
// Vertical stepper that visualises the order lifecycle.
//
// Mirrors the web component: each step shows a circle + label,
// completed steps get a checkmark, the current step pulses,
// and future steps are greyed out.
// ──────────────────────────────────────────────────────────────

import React from "react";
import { View, Text, StyleSheet } from "react-native";
import {
  ORDER_STATUS_FLOW,
  ORDER_STATUS_LABELS,
} from "@commerce/shared";
import type { OrderStatus } from "@commerce/shared";
import { colors, spacing, fontSize, radius } from "../theme";

interface OrderStatusTrackerProps {
  currentStatus: OrderStatus;
}

export function OrderStatusTracker({
  currentStatus,
}: OrderStatusTrackerProps) {
  const currentIndex = ORDER_STATUS_FLOW.indexOf(currentStatus);

  return (
    <View style={styles.container}>
      {ORDER_STATUS_FLOW.map((status, index) => {
        const isCompleted = index < currentIndex;
        const isCurrent = index === currentIndex;
        const isLast = index === ORDER_STATUS_FLOW.length - 1;

        return (
          <View key={status} style={styles.step}>
            {/* Circle + connector line */}
            <View style={styles.indicator}>
              <View
                style={[
                  styles.circle,
                  isCompleted && styles.circleCompleted,
                  isCurrent && styles.circleCurrent,
                ]}
              >
                {isCompleted ? (
                  <Text style={styles.checkmark}>✓</Text>
                ) : (
                  <Text
                    style={[
                      styles.stepNumber,
                      (isCompleted || isCurrent) &&
                        styles.stepNumberActive,
                    ]}
                  >
                    {index + 1}
                  </Text>
                )}
              </View>
              {/* Connector line to next step */}
              {!isLast ? (
                <View
                  style={[
                    styles.connector,
                    isCompleted && styles.connectorCompleted,
                  ]}
                />
              ) : null}
            </View>

            {/* Label + timestamp area */}
            <View style={styles.content}>
              <Text
                style={[
                  styles.label,
                  isCompleted && styles.labelCompleted,
                  isCurrent && styles.labelCurrent,
                ]}
              >
                {ORDER_STATUS_LABELS[status]}
              </Text>
              {isCurrent ? (
                <Text style={styles.currentBadge}>Current</Text>
              ) : isCompleted ? (
                <Text style={styles.completedText}>Completed</Text>
              ) : (
                <Text style={styles.pendingText}>Pending</Text>
              )}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: spacing.md,
  },
  step: {
    flexDirection: "row",
    minHeight: 72,
  },
  indicator: {
    alignItems: "center",
    width: 40,
  },
  circle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  circleCompleted: {
    backgroundColor: colors.success,
    borderColor: colors.success,
  },
  circleCurrent: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  checkmark: {
    color: colors.textInverse,
    fontSize: fontSize.sm,
    fontWeight: "700",
  },
  stepNumber: {
    fontSize: fontSize.xs,
    fontWeight: "600",
    color: colors.textMuted,
  },
  stepNumberActive: {
    color: colors.textInverse,
  },
  connector: {
    width: 2,
    flex: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.xs,
  },
  connectorCompleted: {
    backgroundColor: colors.success,
  },
  content: {
    flex: 1,
    paddingLeft: spacing.md,
    paddingBottom: spacing.lg,
  },
  label: {
    fontSize: fontSize.md,
    fontWeight: "500",
    color: colors.textMuted,
    marginBottom: spacing.xs,
  },
  labelCompleted: {
    color: colors.text,
  },
  labelCurrent: {
    color: colors.primary,
    fontWeight: "700",
  },
  currentBadge: {
    fontSize: fontSize.xs,
    fontWeight: "600",
    color: colors.primary,
    backgroundColor: colors.primaryLight,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.sm,
    alignSelf: "flex-start",
    overflow: "hidden",
  },
  completedText: {
    fontSize: fontSize.xs,
    color: colors.success,
  },
  pendingText: {
    fontSize: fontSize.xs,
    color: colors.textMuted,
  },
});
