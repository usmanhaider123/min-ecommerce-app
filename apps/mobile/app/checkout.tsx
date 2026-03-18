// ──────────────────────────────────────────────────────────────
// app/checkout.tsx
// Checkout form — collects shipping address and contact phone,
// validated with the shared checkoutSchema (Zod).
// On success, navigates to the order tracking screen.
// ──────────────────────────────────────────────────────────────

import React, { useState } from "react";
import {
  View,
  Text,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
} from "react-native";
import { useRouter } from "expo-router";
import { checkoutSchema } from "@commerce/shared";
import { useCheckout, useCart } from "../src/hooks/useQueries";
import { Button, Input, LoadingView } from "../src/components";
import { colors, spacing, fontSize, radius } from "../src/theme";

export default function CheckoutScreen() {
  const router = useRouter();
  const { data: cart } = useCart();
  const checkout = useCheckout();

  const [shippingAddress, setShippingAddress] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  function handleCheckout() {
    const result = checkoutSchema.safeParse({
      shippingAddress,
      contactPhone,
    });
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.errors.forEach((e) => {
        const field = e.path[0] as string;
        if (!fieldErrors[field]) fieldErrors[field] = e.message;
      });
      setErrors(fieldErrors);
      return;
    }
    setErrors({});

    checkout.mutate(
      { shippingAddress, contactPhone },
      {
        onSuccess: (order) => {
          // Navigate to order tracking screen
          router.replace(`/orders/${order.id}`);
        },
      }
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyIcon}>🛒</Text>
        <Text style={styles.emptyTitle}>Cart is empty</Text>
        <Button
          title="Browse Products"
          onPress={() => router.replace("/")}
          variant="secondary"
        />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        {/* Order summary */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Order Summary</Text>
          {cart.items.map((item) => (
            <View key={item.id} style={styles.summaryItem}>
              <Text style={styles.summaryName} numberOfLines={1}>
                {item.product.name} × {item.quantity}
              </Text>
              <Text style={styles.summaryPrice}>
                ${(item.product.price * item.quantity).toFixed(2)}
              </Text>
            </View>
          ))}
          <View style={styles.divider} />
          <View style={styles.summaryItem}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>
              ${cart.total.toFixed(2)}
            </Text>
          </View>
        </View>

        {/* Shipping form */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Shipping Details</Text>
          <Input
            label="Shipping Address"
            placeholder="123 Main St, New York, NY 10001"
            value={shippingAddress}
            onChangeText={setShippingAddress}
            error={errors.shippingAddress}
            multiline
            numberOfLines={3}
            textAlignVertical="top"
          />
          <Input
            label="Contact Phone"
            placeholder="+1 555-123-4567"
            value={contactPhone}
            onChangeText={setContactPhone}
            error={errors.contactPhone}
            keyboardType="phone-pad"
            textContentType="telephoneNumber"
          />
        </View>

        <Button
          title={`Place Order — $${cart.total.toFixed(2)}`}
          onPress={handleCheckout}
          loading={checkout.isPending}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  container: {
    padding: spacing.xl,
    paddingBottom: spacing.xxxl,
  },
  section: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sectionTitle: {
    fontSize: fontSize.lg,
    fontWeight: "700",
    color: colors.text,
    marginBottom: spacing.lg,
  },
  summaryItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: spacing.sm,
  },
  summaryName: {
    flex: 1,
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginRight: spacing.md,
  },
  summaryPrice: {
    fontSize: fontSize.sm,
    fontWeight: "500",
    color: colors.text,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.sm,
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
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: spacing.xxl,
    backgroundColor: colors.background,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: spacing.lg,
  },
  emptyTitle: {
    fontSize: fontSize.lg,
    fontWeight: "600",
    color: colors.text,
    marginBottom: spacing.xl,
  },
});
