// ──────────────────────────────────────────────────────────────
// src/hooks/useQueries.ts
// TanStack React Query hooks for all server state.
//
// Every data-fetching concern is encapsulated here. Components
// never call the API client directly — they use these hooks,
// which handle caching, deduplication, background refetching,
// and optimistic updates.
// ──────────────────────────────────────────────────────────────

"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { productApi, cartApi, orderApi, authApi } from "@/lib/api";
import { useAppDispatch } from "./useStore";
import { setCredentials, setItemCount, incrementItemCount } from "@/store";
import toast from "react-hot-toast";
import type { ProductQuery, CheckoutInput } from "@commerce/shared";

// ─── Query key factory ──────────────────────────────────────
// Centralised key definitions prevent key mismatches and make
// cache invalidation explicit and predictable.

export const queryKeys = {
  products: {
    all: ["products"] as const,
    list: (params?: Partial<ProductQuery>) => ["products", "list", params] as const,
    detail: (id: string) => ["products", "detail", id] as const,
  },
  cart: {
    current: ["cart"] as const,
  },
  orders: {
    all: ["orders"] as const,
    detail: (id: string) => ["orders", "detail", id] as const,
  },
};

// ─── Auth hooks ──────────────────────────────────────────────

export function useRegister() {
  const dispatch = useAppDispatch();

  return useMutation({
    mutationFn: authApi.register,
    onSuccess: (data) => {
      dispatch(setCredentials({ token: data.token, user: data.user }));
      toast.success("Account created!");
    },
    onError: (err: any) => {
      toast.error(err.message ?? "Registration failed");
    },
  });
}

export function useLogin() {
  const dispatch = useAppDispatch();

  return useMutation({
    mutationFn: authApi.login,
    onSuccess: (data) => {
      dispatch(setCredentials({ token: data.token, user: data.user }));
      toast.success(`Welcome back, ${data.user.name}!`);
    },
    onError: (err: any) => {
      toast.error(err.message ?? "Login failed");
    },
  });
}

// ─── Product hooks ───────────────────────────────────────────

export function useProducts(params?: Partial<ProductQuery>) {
  return useQuery({
    queryKey: queryKeys.products.list(params),
    queryFn: () => productApi.list(params),
    // Products don't change often — cache for 30 seconds
    staleTime: 30_000,
  });
}

export function useProduct(id: string) {
  return useQuery({
    queryKey: queryKeys.products.detail(id),
    queryFn: () => productApi.get(id),
    enabled: !!id, // don't fetch if id is empty
  });
}

// ─── Cart hooks ──────────────────────────────────────────────

export function useCart() {
  const dispatch = useAppDispatch();

  return useQuery({
    queryKey: queryKeys.cart.current,
    queryFn: async () => {
      const cart = await cartApi.get();
      // Sync Redux item count with server reality
      const count = cart.items.reduce((sum, item) => sum + item.quantity, 0);
      dispatch(setItemCount(count));
      return cart;
    },
    // Refetch cart on window focus (catches edits from other tabs)
    refetchOnWindowFocus: true,
  });
}

export function useAddToCart() {
  const queryClient = useQueryClient();
  const dispatch = useAppDispatch();

  return useMutation({
    mutationFn: cartApi.addItem,
    onMutate: (variables) => {
      // Optimistic: bump badge count before server responds
      dispatch(incrementItemCount(variables.quantity));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.cart.current });
      toast.success("Added to cart!");
    },
    onError: (err: any) => {
      // Revert optimistic count by refetching
      queryClient.invalidateQueries({ queryKey: queryKeys.cart.current });
      toast.error(err.message ?? "Failed to add item");
    },
  });
}

export function useUpdateCartItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ itemId, quantity }: { itemId: string; quantity: number }) =>
      cartApi.updateItem(itemId, { quantity }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.cart.current });
    },
    onError: (err: any) => {
      toast.error(err.message ?? "Failed to update");
    },
  });
}

export function useRemoveCartItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (itemId: string) => cartApi.removeItem(itemId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.cart.current });
      toast.success("Item removed");
    },
    onError: (err: any) => {
      toast.error(err.message ?? "Failed to remove");
    },
  });
}

// ─── Order hooks ─────────────────────────────────────────────

export function useCheckout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CheckoutInput) => orderApi.checkout(data),
    onSuccess: () => {
      // Invalidate cart (now empty) and orders list (new order added)
      queryClient.invalidateQueries({ queryKey: queryKeys.cart.current });
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
      toast.success("Order placed!");
    },
    onError: (err: any) => {
      toast.error(err.message ?? "Checkout failed");
    },
  });
}

export function useOrders() {
  return useQuery({
    queryKey: queryKeys.orders.all,
    queryFn: orderApi.list,
  });
}

export function useOrder(id: string) {
  return useQuery({
    queryKey: queryKeys.orders.detail(id),
    queryFn: () => orderApi.get(id),
    enabled: !!id,
    // Refetch frequently to catch status changes
    refetchInterval: 10_000,
  });
}
