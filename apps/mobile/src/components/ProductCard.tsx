// ──────────────────────────────────────────────────────────────
// src/components/ProductCard.tsx
// Displays a single product in the catalog list. Tapping the
// card navigates to the product detail screen.
// ──────────────────────────────────────────────────────────────

import React from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { useRouter } from "expo-router";
import type { Product } from "@commerce/shared";
import { colors, spacing, fontSize, radius } from "../theme";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const router = useRouter();

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => router.push(`/products/${product.id}`)}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={`${product.name}, $${product.price.toFixed(2)}`}
    >
      <Image
        source={{ uri: product.imageUrl }}
        style={styles.image}
        resizeMode="cover"
      />
      <View style={styles.info}>
        <Text style={styles.category}>{product.category}</Text>
        <Text style={styles.name} numberOfLines={2}>
          {product.name}
        </Text>
        <View style={styles.bottom}>
          <Text style={styles.price}>
            ${product.price.toFixed(2)}
          </Text>
          {product.stock <= 5 && product.stock > 0 ? (
            <Text style={styles.lowStock}>
              Only {product.stock} left
            </Text>
          ) : product.stock === 0 ? (
            <Text style={styles.outOfStock}>Out of stock</Text>
          ) : null}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.background,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
    marginBottom: spacing.md,
  },
  image: {
    width: "100%",
    height: 160,
    backgroundColor: colors.surface,
  },
  info: {
    padding: spacing.md,
  },
  category: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
    fontWeight: "500",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: spacing.xs,
  },
  name: {
    fontSize: fontSize.md,
    fontWeight: "600",
    color: colors.text,
    marginBottom: spacing.sm,
  },
  bottom: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  price: {
    fontSize: fontSize.lg,
    fontWeight: "700",
    color: colors.primary,
  },
  lowStock: {
    fontSize: fontSize.xs,
    color: colors.warning,
    fontWeight: "500",
  },
  outOfStock: {
    fontSize: fontSize.xs,
    color: colors.error,
    fontWeight: "500",
  },
});
