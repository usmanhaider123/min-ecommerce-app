// ──────────────────────────────────────────────────────────────
// app/products/[id].tsx
// Product detail screen — shows full product info with an
// "Add to Cart" button. Quantity selector allows 1–10.
// ──────────────────────────────────────────────────────────────

import React, { useState } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useProduct, useAddToCart } from "../../src/hooks/useQueries";
import { Button, LoadingView, ErrorView } from "../../src/components";
import { colors, spacing, fontSize, radius } from "../../src/theme";

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: product, isLoading, isError, refetch } = useProduct(id);
  const addToCart = useAddToCart();
  const [quantity, setQuantity] = useState(1);

  if (isLoading) return <LoadingView />;
  if (isError || !product) return <ErrorView onRetry={refetch} />;

  const outOfStock = product.stock === 0;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      {/* Product image */}
      <Image
        source={{ uri: product.imageUrl }}
        style={styles.image}
        resizeMode="cover"
      />

      {/* Info section */}
      <View style={styles.info}>
        <Text style={styles.category}>{product.category}</Text>
        <Text style={styles.name}>{product.name}</Text>
        <Text style={styles.price}>
          ${product.price.toFixed(2)}
        </Text>

        {/* Stock indicator */}
        <View style={styles.stockRow}>
          <View
            style={[
              styles.stockDot,
              {
                backgroundColor: outOfStock
                  ? colors.error
                  : product.stock <= 5
                  ? colors.warning
                  : colors.success,
              },
            ]}
          />
          <Text style={styles.stockText}>
            {outOfStock
              ? "Out of stock"
              : product.stock <= 5
              ? `Only ${product.stock} left`
              : `${product.stock} in stock`}
          </Text>
        </View>

        {/* Description */}
        <Text style={styles.descriptionLabel}>Description</Text>
        <Text style={styles.description}>
          {product.description}
        </Text>

        {/* Quantity selector */}
        {!outOfStock ? (
          <>
            <View style={styles.quantityRow}>
              <Text style={styles.quantityLabel}>Quantity</Text>
              <View style={styles.quantityControls}>
                <TouchableOpacity
                  style={styles.qtyButton}
                  onPress={() =>
                    setQuantity((q) => Math.max(1, q - 1))
                  }
                  disabled={quantity <= 1}
                  accessibilityLabel="Decrease quantity"
                >
                  <Ionicons
                    name="remove"
                    size={20}
                    color={
                      quantity <= 1
                        ? colors.textMuted
                        : colors.text
                    }
                  />
                </TouchableOpacity>
                <Text style={styles.qtyValue}>{quantity}</Text>
                <TouchableOpacity
                  style={styles.qtyButton}
                  onPress={() =>
                    setQuantity((q) =>
                      Math.min(product.stock, q + 1)
                    )
                  }
                  disabled={quantity >= product.stock}
                  accessibilityLabel="Increase quantity"
                >
                  <Ionicons
                    name="add"
                    size={20}
                    color={
                      quantity >= product.stock
                        ? colors.textMuted
                        : colors.text
                    }
                  />
                </TouchableOpacity>
              </View>
            </View>

            <Button
              title={`Add to Cart — $${(
                product.price * quantity
              ).toFixed(2)}`}
              onPress={() =>
                addToCart.mutate({
                  productId: product.id,
                  quantity,
                })
              }
              loading={addToCart.isPending}
              style={{ marginTop: spacing.xl }}
            />
          </>
        ) : (
          <Button
            title="Out of Stock"
            onPress={() => {}}
            disabled
            style={{ marginTop: spacing.xl }}
          />
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingBottom: spacing.xxxl,
  },
  image: {
    width: "100%",
    height: 300,
    backgroundColor: colors.surface,
  },
  info: {
    padding: spacing.xl,
  },
  category: {
    fontSize: fontSize.xs,
    fontWeight: "600",
    color: colors.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: spacing.xs,
  },
  name: {
    fontSize: fontSize.xxl,
    fontWeight: "700",
    color: colors.text,
    marginBottom: spacing.sm,
  },
  price: {
    fontSize: fontSize.xl,
    fontWeight: "700",
    color: colors.primary,
    marginBottom: spacing.md,
  },
  stockRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: spacing.xl,
    gap: spacing.sm,
  },
  stockDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  stockText: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  descriptionLabel: {
    fontSize: fontSize.sm,
    fontWeight: "600",
    color: colors.text,
    marginBottom: spacing.sm,
  },
  description: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
    lineHeight: 24,
    marginBottom: spacing.xl,
  },
  quantityRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  quantityLabel: {
    fontSize: fontSize.md,
    fontWeight: "500",
    color: colors.text,
  },
  quantityControls: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    overflow: "hidden",
  },
  qtyButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  qtyValue: {
    width: 40,
    textAlign: "center",
    fontSize: fontSize.md,
    fontWeight: "600",
    color: colors.text,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: colors.border,
    lineHeight: 40,
  },
});
