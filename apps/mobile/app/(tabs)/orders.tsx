// ──────────────────────────────────────────────────────────────
// app/(tabs)/orders.tsx
// Order history list. Each row shows order ID, date, total, and
// current status badge. Tapping navigates to the tracking screen.
// ──────────────────────────────────────────────────────────────

import React from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
} from "react-native";
import { useRouter } from "expo-router";
import { ORDER_STATUS_LABELS } from "@commerce/shared";
import type { Order, OrderStatus } from "@commerce/shared";
import { useOrders } from "../../src/hooks/useQueries";
import {
  LoadingView,
  ErrorView,
  EmptyView,
} from "../../src/components";
import { colors, spacing, fontSize, radius } from "../../src/theme";

// ─── Status badge colours ───────────────────────────────────

const STATUS_COLORS: Record<
  OrderStatus,
  { bg: string; text: string }
> = {
  PLACED: { bg: colors.primaryLight, text: colors.primary },
  PAID: { bg: colors.primaryLight, text: colors.primary },
  PACKED: { bg: colors.warningLight, text: colors.warning },
  SHIPPED: { bg: colors.warningLight, text: colors.warning },
  DELIVERED: { bg: colors.successLight, text: colors.success },
};

export default function OrdersScreen() {
  const router = useRouter();
  const { data: orders, isLoading, isError, refetch, isFetching } =
    useOrders();

  if (isLoading) return <LoadingView message="Loading orders..." />;
  if (isError) return <ErrorView onRetry={refetch} />;
  if (!orders || orders.length === 0) {
    return (
      <EmptyView
        icon="📦"
        title="No orders yet"
        subtitle="Your orders will appear here after checkout"
      />
    );
  }

  function renderOrder({ item }: { item: Order }) {
    const statusColor = STATUS_COLORS[item.status];
    const date = new Date(item.createdAt).toLocaleDateString(
      "en-US",
      { month: "short", day: "numeric", year: "numeric" }
    );

    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => router.push(`/orders/${item.id}`)}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel={`Order ${item.id.slice(0, 8)}, ${ORDER_STATUS_LABELS[item.status]}`}
      >
        <View style={styles.cardHeader}>
          <Text style={styles.orderId}>
            #{item.id.slice(0, 8).toUpperCase()}
          </Text>
          <View
            style={[styles.badge, { backgroundColor: statusColor.bg }]}
          >
            <Text
              style={[styles.badgeText, { color: statusColor.text }]}
            >
              {ORDER_STATUS_LABELS[item.status]}
            </Text>
          </View>
        </View>

        <View style={styles.cardBody}>
          <Text style={styles.date}>{date}</Text>
          <Text style={styles.items}>
            {item.items.length}{" "}
            {item.items.length === 1 ? "item" : "items"}
          </Text>
        </View>

        <View style={styles.cardFooter}>
          <Text style={styles.total}>
            ${item.total.toFixed(2)}
          </Text>
          <Text style={styles.trackCta}>Track →</Text>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <FlatList
      data={orders}
      keyExtractor={(item) => item.id}
      renderItem={renderOrder}
      contentContainerStyle={styles.list}
      ItemSeparatorComponent={() => <View style={{ height: spacing.md }} />}
      refreshControl={
        <RefreshControl
          refreshing={isFetching && !isLoading}
          onRefresh={refetch}
          tintColor={colors.primary}
        />
      }
    />
  );
}

const styles = StyleSheet.create({
  list: {
    padding: spacing.lg,
  },
  card: {
    backgroundColor: colors.background,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  orderId: {
    fontSize: fontSize.md,
    fontWeight: "700",
    color: colors.text,
  },
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.sm,
  },
  badgeText: {
    fontSize: fontSize.xs,
    fontWeight: "600",
  },
  cardBody: {
    flexDirection: "row",
    gap: spacing.lg,
    marginBottom: spacing.md,
  },
  date: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  items: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.md,
  },
  total: {
    fontSize: fontSize.lg,
    fontWeight: "700",
    color: colors.primary,
  },
  trackCta: {
    fontSize: fontSize.sm,
    fontWeight: "600",
    color: colors.primary,
  },
});
