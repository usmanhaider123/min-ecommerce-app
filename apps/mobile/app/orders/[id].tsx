// ──────────────────────────────────────────────────────────────
// app/orders/[id].tsx
// Order tracking screen with realtime status updates via
// Socket.IO. Joins the order room on mount, leaves on unmount.
// When a status update arrives, TanStack Query cache is
// invalidated → the UI re-renders with the new status.
// ──────────────────────────────────────────────────────────────

import React, { useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
} from "react-native";
import { useLocalSearchParams } from "expo-router";
import { useQueryClient } from "@tanstack/react-query";
import { useOrder, queryKeys } from "../../src/hooks/useQueries";
import { useSocket } from "../../src/socket/useSocket";
import { useAppSelector } from "../../src/store";
import {
  OrderStatusTracker,
  LoadingView,
  ErrorView,
} from "../../src/components";
import { colors, spacing, fontSize, radius } from "../../src/theme";

export default function OrderTrackingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const queryClient = useQueryClient();
  const { joinOrderRoom, leaveOrderRoom } = useSocket();
  const isConnected = useAppSelector((s) => s.socket.isConnected);
  const lastUpdate = useAppSelector((s) => s.socket.lastOrderUpdate);

  const { data: order, isLoading, isError, refetch } = useOrder(id);

  // ── Join / leave the order's Socket.IO room ───────────────
  useEffect(() => {
    if (id && isConnected) {
      joinOrderRoom(id);
    }
    return () => {
      if (id) leaveOrderRoom(id);
    };
  }, [id, isConnected, joinOrderRoom, leaveOrderRoom]);

  // ── When a realtime update arrives for this order,
  //    invalidate the cache so TanStack Query refetches ──────
  useEffect(() => {
    if (lastUpdate && lastUpdate.orderId === id) {
      queryClient.invalidateQueries({
        queryKey: queryKeys.orders.detail(id),
      });
    }
  }, [lastUpdate, id, queryClient]);

  if (isLoading) return <LoadingView message="Loading order..." />;
  if (isError || !order) return <ErrorView onRetry={refetch} />;

  const date = new Date(order.createdAt).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      {/* Connection indicator */}
      <View
        style={[
          styles.connectionBanner,
          {
            backgroundColor: isConnected
              ? colors.successLight
              : colors.warningLight,
          },
        ]}
      >
        <View
          style={[
            styles.connectionDot,
            {
              backgroundColor: isConnected
                ? colors.success
                : colors.warning,
            },
          ]}
        />
        <Text
          style={[
            styles.connectionText,
            {
              color: isConnected
                ? colors.success
                : colors.warning,
            },
          ]}
        >
          {isConnected
            ? "Live updates active"
            : "Connecting..."}
        </Text>
      </View>

      {/* Order header */}
      <View style={styles.header}>
        <Text style={styles.orderLabel}>Order</Text>
        <Text style={styles.orderId}>
          #{order.id.slice(0, 8).toUpperCase()}
        </Text>
        <Text style={styles.date}>{date}</Text>
      </View>

      {/* Status tracker */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Delivery Progress</Text>
        <OrderStatusTracker currentStatus={order.status} />
      </View>

      {/* Order items */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Items</Text>
        {order.items.map((item) => (
          <View key={item.id} style={styles.itemRow}>
            <View style={styles.itemInfo}>
              <Text style={styles.itemName} numberOfLines={1}>
                {item.productName}
              </Text>
              <Text style={styles.itemQty}>Qty: {item.quantity}</Text>
            </View>
            <Text style={styles.itemPrice}>
              ${(item.productPrice * item.quantity).toFixed(2)}
            </Text>
          </View>
        ))}
        <View style={styles.divider} />
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalValue}>
            ${order.total.toFixed(2)}
          </Text>
        </View>
      </View>

      {/* Shipping info */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Shipping To</Text>
        <Text style={styles.shippingText}>
          {order.shippingAddress}
        </Text>
        <Text style={styles.shippingText}>
          {order.contactPhone}
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxxl,
  },
  connectionBanner: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    marginBottom: spacing.lg,
    gap: spacing.sm,
  },
  connectionDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  connectionText: {
    fontSize: fontSize.xs,
    fontWeight: "600",
  },
  header: {
    marginBottom: spacing.xl,
  },
  orderLabel: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    fontWeight: "500",
  },
  orderId: {
    fontSize: fontSize.xxl,
    fontWeight: "700",
    color: colors.text,
    marginBottom: spacing.xs,
  },
  date: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  section: {
    backgroundColor: colors.background,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sectionTitle: {
    fontSize: fontSize.md,
    fontWeight: "700",
    color: colors.text,
    marginBottom: spacing.md,
  },
  itemRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: spacing.sm,
  },
  itemInfo: {
    flex: 1,
    marginRight: spacing.md,
  },
  itemName: {
    fontSize: fontSize.sm,
    fontWeight: "500",
    color: colors.text,
  },
  itemQty: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
    marginTop: 2,
  },
  itemPrice: {
    fontSize: fontSize.sm,
    fontWeight: "600",
    color: colors.text,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.md,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  totalLabel: {
    fontSize: fontSize.md,
    fontWeight: "700",
    color: colors.text,
  },
  totalValue: {
    fontSize: fontSize.lg,
    fontWeight: "700",
    color: colors.primary,
  },
  shippingText: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    lineHeight: 22,
  },
});
