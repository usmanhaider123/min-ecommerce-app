// ──────────────────────────────────────────────────────────────
// app/(tabs)/index.tsx
// Product catalog with search, category filter, sort, and
// infinite-scroll–style "Load more" pagination.
// ──────────────────────────────────────────────────────────────

import React, { useState, useCallback } from "react";
import { useDebounce } from "../../src/hooks/useDebounce";
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { PRODUCT_CATEGORIES } from "@commerce/shared";
import { useProducts } from "../../src/hooks/useQueries";
import { useLogout } from "../../src/hooks/useQueries";
import {
  ProductCard,
  LoadingView,
  ErrorView,
  EmptyView,
} from "../../src/components";
import { colors, spacing, fontSize, radius } from "../../src/theme";

type SortOption = "price_asc" | "price_desc" | "newest" | undefined;

const SORT_OPTIONS: { label: string; value: SortOption }[] = [
  { label: "Newest", value: "newest" },
  { label: "Price ↑", value: "price_asc" },
  { label: "Price ↓", value: "price_desc" },
];

export default function ProductsScreen() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string | undefined>();
  const [sortBy, setSortBy] = useState<SortOption>(undefined);
  const [page, setPage] = useState(1);

  const logout = useLogout();
  const debouncedSearch = useDebounce(search, 400);

  const { data, isLoading, isError, refetch, isFetching } =
    useProducts({
      page,
      limit: 12,
      search: debouncedSearch || undefined,
      category,
      sortBy,
    });

  const handleCategoryPress = useCallback(
    (cat: string) => {
      setCategory((prev) => (prev === cat ? undefined : cat));
      setPage(1);
    },
    []
  );

  // ─── Render states ──────────────────────────────────────────
  if (isLoading) return <LoadingView message="Loading products..." />;
  if (isError) return <ErrorView onRetry={refetch} />;

  const products = data?.data ?? [];
  const totalPages = data?.meta.totalPages ?? 1;

  return (
    <View style={styles.container}>
      {/* Search bar */}
      <View style={styles.searchRow}>
        <View style={styles.searchBox}>
          <Ionicons
            name="search"
            size={18}
            color={colors.textMuted}
          />
          <TextInput
            style={styles.searchInput}
            placeholder="Search products..."
            placeholderTextColor={colors.textMuted}
            value={search}
            onChangeText={(text) => {
              setSearch(text);
              setPage(1);
            }}
            returnKeyType="search"
            accessibilityLabel="Search products"
          />
          {search ? (
            <TouchableOpacity
              onPress={() => {
                setSearch("");
                setPage(1);
              }}
              accessibilityLabel="Clear search"
            >
              <Ionicons
                name="close-circle"
                size={18}
                color={colors.textMuted}
              />
            </TouchableOpacity>
          ) : null}
        </View>
        <TouchableOpacity
          style={styles.logoutButton}
          onPress={logout}
          accessibilityLabel="Logout"
        >
          <Ionicons
            name="log-out-outline"
            size={22}
            color={colors.textSecondary}
          />
        </TouchableOpacity>
      </View>

      {/* Category + Sort chips — single scrollable row */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chipScroll}
        contentContainerStyle={styles.chipContainer}
      >
        {PRODUCT_CATEGORIES.map((cat) => (
          <TouchableOpacity
            key={cat}
            style={[styles.chip, category === cat && styles.chipActive]}
            onPress={() => handleCategoryPress(cat)}
            accessibilityRole="button"
            accessibilityState={{ selected: category === cat }}
          >
            <Text style={[styles.chipText, category === cat && styles.chipTextActive]}>
              {cat}
            </Text>
          </TouchableOpacity>
        ))}

        {/* Divider */}
        <View style={styles.chipDivider} />

        {SORT_OPTIONS.map((opt) => (
          <TouchableOpacity
            key={opt.value}
            style={[styles.sortChip, sortBy === opt.value && styles.sortChipActive]}
            onPress={() => {
              setSortBy((prev) => prev === opt.value ? undefined : opt.value);
              setPage(1);
            }}
          >
            <Text style={[styles.sortChipText, sortBy === opt.value && styles.sortChipTextActive]}>
              {opt.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Product list */}
      {products.length === 0 ? (
        <EmptyView
          icon="🔍"
          title="No products found"
          subtitle="Try adjusting your search or filters"
        />
      ) : (
        <FlatList
          data={products}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <ProductCard product={item} />}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl
              refreshing={isFetching && !isLoading}
              onRefresh={refetch}
              tintColor={colors.primary}
            />
          }
          ListFooterComponent={
            totalPages > 1 ? (
              <View style={styles.pagination}>
                <TouchableOpacity
                  style={[
                    styles.pageButton,
                    page <= 1 && styles.pageButtonDisabled,
                  ]}
                  disabled={page <= 1}
                  onPress={() => setPage((p) => p - 1)}
                >
                  <Text style={styles.pageButtonText}>← Prev</Text>
                </TouchableOpacity>
                <Text style={styles.pageInfo}>
                  {page} / {totalPages}
                </Text>
                <TouchableOpacity
                  style={[
                    styles.pageButton,
                    page >= totalPages && styles.pageButtonDisabled,
                  ]}
                  disabled={page >= totalPages}
                  onPress={() => setPage((p) => p + 1)}
                >
                  <Text style={styles.pageButtonText}>Next →</Text>
                </TouchableOpacity>
              </View>
            ) : null
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    gap: spacing.sm,
  },
  searchBox: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    height: 44,
    gap: spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: fontSize.md,
    color: colors.text,
  },
  logoutButton: {
    padding: spacing.sm,
  },
  chipScroll: {
    flexGrow: 0,
    flexShrink: 0,
  },
  chipContainer: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    gap: spacing.sm,
    alignItems: "center",
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.full,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    marginRight: spacing.sm,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    fontWeight: "500",
  },
  chipTextActive: {
    color: colors.textInverse,
  },
  sortContainer: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
    gap: spacing.sm,
  },
  sortChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
    borderRadius: radius.sm,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    marginRight: spacing.sm,
  },
  sortChipActive: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primary,
  },
  chipDivider: {
    width: 1,
    height: 20,
    backgroundColor: colors.border,
    alignSelf: "center",
    marginHorizontal: spacing.sm,
  },
  sortChipText: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
  },
  sortChipTextActive: {
    color: colors.primary,
    fontWeight: "600",
  },
  list: {
    padding: spacing.lg,
  },
  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: spacing.lg,
    gap: spacing.lg,
  },
  pageButton: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pageButtonDisabled: {
    opacity: 0.4,
  },
  pageButtonText: {
    fontSize: fontSize.sm,
    color: colors.text,
    fontWeight: "500",
  },
  pageInfo: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
});
