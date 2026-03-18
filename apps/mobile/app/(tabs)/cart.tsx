// ──────────────────────────────────────────────────────────────
// app/(tabs)/cart.tsx
// Cart screen showing all items with quantity controls,
// remove buttons, total calculation, and checkout CTA.
// ──────────────────────────────────────────────────────────────

import React from "react";
import {
  View,
  Text,
  Image,
  FlatList,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import {
  useCart,
  useUpdateCartItem,
  useRemoveCartItem,
} from "../../src/hooks/useQueries";
import {
  Button,
  LoadingView,
  ErrorView,
  EmptyView,
} from "../../src/components";
import type { CartItem } from "@commerce/shared";
import { colors, spacing, fontSize, radius } from "../../src/theme";

export default function CartScreen() {
  const router = useRouter();
  const { data: cart, isLoading, isError, refetch } = useCart();
  const updateItem = useUpdateCartItem();
  const removeItem = useRemoveCartItem();

  if (isLoading) return <LoadingView message="Loading cart..." />;
  if (isError) return <ErrorView onRetry={refetch} />;
  if (!cart || cart.items.length === 0) {
    return (
      <EmptyView
        icon="🛒"
        title="Your cart is empty"
        subtitle="Browse products and add items to your cart"
      />
    );
  }

  function renderCartItem({ item }: { item: CartItem }) {
    return (
      <View style={styles.item}>
        <Image
          source={{ uri: item.product.imageUrl }}
          style={styles.itemImage}
          resizeMode="cover"
        />
        <View style={styles.itemInfo}>
          <Text style={styles.itemName} numberOfLines={2}>
            {item.product.name}
          </Text>
          <Text style={styles.itemPrice}>
            ${item.product.price.toFixed(2)}
          </Text>

          {/* Quantity controls */}
          <View style={styles.qtyRow}>
            <View style={styles.qtyControls}>
              <TouchableOpacity
                style={styles.qtyBtn}
                onPress={() =>
                  item.quantity > 1
                    ? updateItem.mutate({
                        itemId: item.id,
                        quantity: item.quantity - 1,
                      })
                    : removeItem.mutate(item.id)
                }
                accessibilityLabel="Decrease quantity"
              >
                <Ionicons
                  name={item.quantity <= 1 ? "trash-outline" : "remove"}
                  size={16}
                  color={
                    item.quantity <= 1
                      ? colors.error
                      : colors.text
                  }
                />
              </TouchableOpacity>
              <Text style={styles.qtyValue}>{item.quantity}</Text>
              <TouchableOpacity
                style={styles.qtyBtn}
                onPress={() =>
                  updateItem.mutate({
                    itemId: item.id,
                    quantity: item.quantity + 1,
                  })
                }
                accessibilityLabel="Increase quantity"
              >
                <Ionicons name="add" size={16} color={colors.text} />
              </TouchableOpacity>
            </View>

            <Text style={styles.lineTotal}>
              ${(item.product.price * item.quantity).toFixed(2)}
            </Text>
          </View>
        </View>

        {/* Remove button */}
        <TouchableOpacity
          style={styles.removeBtn}
          onPress={() => removeItem.mutate(item.id)}
          accessibilityLabel={`Remove ${item.product.name} from cart`}
        >
          <Ionicons
            name="close"
            size={18}
            color={colors.textMuted}
          />
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={cart.items}
        keyExtractor={(item) => item.id}
        renderItem={renderCartItem}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />

      {/* Footer: total + checkout */}
      <View style={styles.footer}>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalValue}>
            ${cart.total.toFixed(2)}
          </Text>
        </View>
        <Button
          title="Proceed to Checkout"
          onPress={() => router.push("/checkout")}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  list: {
    padding: spacing.lg,
  },
  item: {
    flexDirection: "row",
    backgroundColor: colors.background,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  itemImage: {
    width: 80,
    height: 80,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  itemInfo: {
    flex: 1,
    marginLeft: spacing.md,
  },
  itemName: {
    fontSize: fontSize.sm,
    fontWeight: "600",
    color: colors.text,
    marginBottom: spacing.xs,
  },
  itemPrice: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  qtyRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  qtyControls: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
  },
  qtyBtn: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  qtyValue: {
    width: 28,
    textAlign: "center",
    fontSize: fontSize.sm,
    fontWeight: "600",
    color: colors.text,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: colors.border,
    lineHeight: 32,
  },
  lineTotal: {
    fontSize: fontSize.sm,
    fontWeight: "700",
    color: colors.primary,
  },
  removeBtn: {
    padding: spacing.xs,
    marginLeft: spacing.xs,
  },
  separator: {
    height: spacing.md,
  },
  footer: {
    padding: spacing.xl,
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.lg,
  },
  totalLabel: {
    fontSize: fontSize.lg,
    fontWeight: "600",
    color: colors.text,
  },
  totalValue: {
    fontSize: fontSize.xxl,
    fontWeight: "700",
    color: colors.primary,
  },
});
