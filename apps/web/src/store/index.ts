// ──────────────────────────────────────────────────────────────
// src/store/index.ts
// Redux Toolkit store.
//
// We use Redux for client-only state that doesn't come from the
// server: cart drawer visibility, user session token, and
// websocket connection status. Server state (products, cart data,
// orders) is handled by TanStack Query.
// ──────────────────────────────────────────────────────────────

import { configureStore, createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { User, OrderStatusUpdatedEvent } from "@commerce/shared";

// ─── Auth slice ──────────────────────────────────────────────
// Manages JWT and user profile in Redux so components can check
// auth state synchronously without async calls.

interface AuthState {
  token: string | null;
  user: User | null;
}

const initialAuth: AuthState = {
  token: typeof window !== "undefined" ? localStorage.getItem("token") : null,
  user: typeof window !== "undefined"
    ? JSON.parse(localStorage.getItem("user") ?? "null")
    : null,
};

const authSlice = createSlice({
  name: "auth",
  initialState: initialAuth,
  reducers: {
    // Called after successful login/register
    setCredentials(state, action: PayloadAction<{ token: string; user: User }>) {
      state.token = action.payload.token;
      state.user = action.payload.user;
      // Persist to localStorage for page refreshes
      localStorage.setItem("token", action.payload.token);
      localStorage.setItem("user", JSON.stringify(action.payload.user));
    },
    // Called on logout
    clearCredentials(state) {
      state.token = null;
      state.user = null;
      localStorage.removeItem("token");
      localStorage.removeItem("user");
    },
  },
});

// ─── Cart UI slice ───────────────────────────────────────────
// Controls the cart drawer's open/close state and item count
// badge (optimistic count before server confirms).

interface CartUIState {
  isDrawerOpen: boolean;
  itemCount: number;       // optimistic count for the nav badge
}

const cartUISlice = createSlice({
  name: "cartUI",
  initialState: { isDrawerOpen: false, itemCount: 0 } as CartUIState,
  reducers: {
    openDrawer(state) { state.isDrawerOpen = true; },
    closeDrawer(state) { state.isDrawerOpen = false; },
    toggleDrawer(state) { state.isDrawerOpen = !state.isDrawerOpen; },
    setItemCount(state, action: PayloadAction<number>) {
      state.itemCount = action.payload;
    },
    // Optimistically increment before server confirms
    incrementItemCount(state, action: PayloadAction<number>) {
      state.itemCount += action.payload;
    },
  },
});

// ─── WebSocket slice ─────────────────────────────────────────
// Tracks socket connection state and queues realtime order updates
// so components can display live status changes.

interface SocketState {
  isConnected: boolean;
  lastOrderUpdate: OrderStatusUpdatedEvent | null;
}

const socketSlice = createSlice({
  name: "socket",
  initialState: { isConnected: false, lastOrderUpdate: null } as SocketState,
  reducers: {
    setConnected(state, action: PayloadAction<boolean>) {
      state.isConnected = action.payload;
    },
    setOrderUpdate(state, action: PayloadAction<OrderStatusUpdatedEvent>) {
      state.lastOrderUpdate = action.payload;
    },
    clearOrderUpdate(state) {
      state.lastOrderUpdate = null;
    },
  },
});

// ─── Store ───────────────────────────────────────────────────

export const store = configureStore({
  reducer: {
    auth: authSlice.reducer,
    cartUI: cartUISlice.reducer,
    socket: socketSlice.reducer,
  },
});

// Export actions
export const { setCredentials, clearCredentials } = authSlice.actions;
export const { openDrawer, closeDrawer, toggleDrawer, setItemCount, incrementItemCount } = cartUISlice.actions;
export const { setConnected, setOrderUpdate, clearOrderUpdate } = socketSlice.actions;

// Export typed hooks helpers
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
