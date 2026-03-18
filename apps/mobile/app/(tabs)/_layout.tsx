// ──────────────────────────────────────────────────────────────
// app/(tabs)/_layout.tsx
// Bottom tab navigator with three tabs:
//   1. Products (catalog browsing)
//   2. Cart (items + proceed to checkout)
//   3. Orders (order history + tracking links)
// ──────────────────────────────────────────────────────────────

import React from "react";
import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useAppSelector } from "../../src/store";
import { colors, fontSize } from "../../src/theme";

export default function TabLayout() {
  const itemCount = useAppSelector((s) => s.cartUI.itemCount);
  const isConnected = useAppSelector((s) => s.socket.isConnected);

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: { fontSize: fontSize.xs, fontWeight: "500" },
        tabBarStyle: {
          backgroundColor: colors.background,
          borderTopColor: colors.border,
        },
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.text,
        headerTitleStyle: { fontWeight: "600" },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Products",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="grid-outline" size={size} color={color} />
          ),
          headerRight: () =>
            isConnected ? (
              <Ionicons
                name="radio"
                size={16}
                color={colors.success}
                style={{ marginRight: 16 }}
              />
            ) : null,
        }}
      />
      <Tabs.Screen
        name="cart"
        options={{
          title: "Cart",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="cart-outline" size={size} color={color} />
          ),
          tabBarBadge: itemCount > 0 ? itemCount : undefined,
          tabBarBadgeStyle: {
            backgroundColor: colors.primary,
            fontSize: fontSize.xs,
          },
        }}
      />
      <Tabs.Screen
        name="orders"
        options={{
          title: "Orders",
          tabBarIcon: ({ color, size }) => (
            <Ionicons
              name="receipt-outline"
              size={size}
              color={color}
            />
          ),
        }}
      />
    </Tabs>
  );
}
