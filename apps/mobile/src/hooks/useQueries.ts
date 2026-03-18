// ──────────────────────────────────────────────────────────────
// src/hooks/useQueries.ts
// TanStack React Query hooks for all server state.
//
// Mirrors the web app's hook structure so both clients behave
// identically against the same API. Components call these hooks
// instead of touching the API client directly.
// ──────────────────────────────────────────────────────────────

import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import {
  authApi,
  productApi,
  cartApi,
  orderApi,
  setToken,
  clearToken,
} from "../api/client";
import { useAppDispatch } from "../store";
import {
  setCredentials,
  clearCredentials,
  setItemCount,
  incrementItemCount,
} from "../store";
import * as SecureStore from "expo-secure-store";
import type { ProductQuery, CheckoutInput } from "@commerce/shared";
import { Alert } from "react-native";

// ─── Query key factory ──────────────────────────────────────

export const queryKeys = {
  products: {
    all: ["products"] as const,
    list: (params?: Partial<ProductQuery>) =>
      ["products", "list", params] as const,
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

// ─── Auth hooks ─────────────────────────────────────────────

export function useRegister() {
  const dispatch = useAppDispatch();

  return useMutation({
    mutationFn: authApi.register,
    onSuccess: async (data) => {
      // Persist token in SecureStore + update in-memory cache
      await setToken(data.token);
      await SecureStore.setItemAsync("user", JSON.stringify(data.user));
      dispatch(
        setCredentials({ token: data.token, user: data.user })
      );
    },
    onError: (err: any) => {
      Alert.alert("Registration Failed", err.message ?? "Try again");
    },
  });
}

export function useLogin() {
  const dispatch = useAppDispatch();

  return useMutation({
    mutationFn: authApi.login,
    onSuccess: async (data) => {
      await setToken(data.token);
      await SecureStore.setItemAsync("user", JSON.stringify(data.user));
      dispatch(
        setCredentials({ token: data.token, user: data.user })
      );
    },
    onError: (err: any) => {
      Alert.alert("Login Failed", err.message ?? "Check credentials");
    },
  });
}

export function useLogout() {
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();

  return async () => {
    await clearToken();
    await SecureStore.deleteItemAsync("user");
    dispatch(clearCredentials());
    queryClient.clear();
  };
}

// ─── Product hooks ──────────────────────────────────────────

export function useProducts(params?: Partial<ProductQuery>) {
  return useQuery({
    queryKey: queryKeys.products.list(params),
    queryFn: () => productApi.list(params),
    staleTime: 30_000,
  });
}

export function useProduct(id: string) {
  return useQuery({
    queryKey: queryKeys.products.detail(id),
    queryFn: () => productApi.get(id),
    enabled: !!id,
  });
}

// ─── Cart hooks ─────────────────────────────────────────────

export function useCart() {
  const dispatch = useAppDispatch();

  return useQuery({
    queryKey: queryKeys.cart.current,
    queryFn: async () => {
      const cart = await cartApi.get();
      const count = cart.items.reduce(
        (sum, item) => sum + item.quantity,
        0
      );
      dispatch(setItemCount(count));
      return cart;
    },
  });
}

export function useAddToCart() {
  const queryClient = useQueryClient();
  const dispatch = useAppDispatch();

  return useMutation({
    mutationFn: cartApi.addItem,
    onMutate: (variables) => {
      dispatch(incrementItemCount(variables.quantity));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.cart.current,
      });
      Alert.alert("Success", "Added to cart!");
    },
    onError: (err: any) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.cart.current,
      });
      Alert.alert("Error", err.message ?? "Failed to add item");
    },
  });
}

export function useUpdateCartItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      itemId,
      quantity,
    }: {
      itemId: string;
      quantity: number;
    }) => cartApi.updateItem(itemId, { quantity }),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.cart.current,
      });
    },
    onError: (err: any) => {
      Alert.alert("Error", err.message ?? "Failed to update");
    },
  });
}

export function useRemoveCartItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (itemId: string) => cartApi.removeItem(itemId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.cart.current,
      });
    },
    onError: (err: any) => {
      Alert.alert("Error", err.message ?? "Failed to remove");
    },
  });
}

// ─── Order hooks ────────────────────────────────────────────

export function useCheckout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CheckoutInput) => orderApi.checkout(data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.cart.current,
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.orders.all,
      });
    },
    onError: (err: any) => {
      Alert.alert("Checkout Failed", err.message ?? "Try again");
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
    refetchInterval: 10_000,
  });
}
