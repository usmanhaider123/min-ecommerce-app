// ──────────────────────────────────────────────────────────────
// src/store/index.ts
// Redux Toolkit store for client-only state.
//
// Mirrors the web app's store structure:
//   - auth: JWT token + user profile
//   - cartUI: badge count for tab bar
//   - socket: connection status + last order update
//
// Server state (products, cart, orders) is handled by TanStack
// Query — Redux only manages synchronous UI concerns.
// ──────────────────────────────────────────────────────────────

import { configureStore, createSlice, PayloadAction } from "@reduxjs/toolkit";
import {
  useDispatch,
  useSelector,
  type TypedUseSelectorHook,
} from "react-redux";
import type { User, OrderStatusUpdatedEvent } from "@commerce/shared";

// ─── Auth slice ──────────────────────────────────────────────

interface AuthState {
  token: string | null;
  user: User | null;
  isHydrated: boolean; // true once SecureStore token is loaded
}

const authSlice = createSlice({
  name: "auth",
  initialState: {
    token: null,
    user: null,
    isHydrated: false,
  } as AuthState,
  reducers: {
    /** Called after SecureStore token + user are loaded at app boot */
    hydrate(
      state,
      action: PayloadAction<{ token: string | null; user: User | null }>
    ) {
      state.token = action.payload.token;
      state.user = action.payload.user;
      state.isHydrated = true;
    },
    /** Called after successful login/register */
    setCredentials(
      state,
      action: PayloadAction<{ token: string; user: User }>
    ) {
      state.token = action.payload.token;
      state.user = action.payload.user;
    },
    /** Called on logout */
    clearCredentials(state) {
      state.token = null;
      state.user = null;
    },
  },
});

// ─── Cart UI slice ───────────────────────────────────────────

interface CartUIState {
  itemCount: number;
}

const cartUISlice = createSlice({
  name: "cartUI",
  initialState: { itemCount: 0 } as CartUIState,
  reducers: {
    setItemCount(state, action: PayloadAction<number>) {
      state.itemCount = action.payload;
    },
    incrementItemCount(state, action: PayloadAction<number>) {
      state.itemCount += action.payload;
    },
  },
});

// ─── Socket slice ────────────────────────────────────────────

interface SocketState {
  isConnected: boolean;
  lastOrderUpdate: OrderStatusUpdatedEvent | null;
}

const socketSlice = createSlice({
  name: "socket",
  initialState: {
    isConnected: false,
    lastOrderUpdate: null,
  } as SocketState,
  reducers: {
    setConnected(state, action: PayloadAction<boolean>) {
      state.isConnected = action.payload;
    },
    setOrderUpdate(
      state,
      action: PayloadAction<OrderStatusUpdatedEvent>
    ) {
      state.lastOrderUpdate = action.payload;
    },
    clearOrderUpdate(state) {
      state.lastOrderUpdate = null;
    },
  },
});

// ─── Store ──────────────────────────────────────────────────

export const store = configureStore({
  reducer: {
    auth: authSlice.reducer,
    cartUI: cartUISlice.reducer,
    socket: socketSlice.reducer,
  },
});

// ─── Exports ────────────────────────────────────────────────

export const { hydrate, setCredentials, clearCredentials } =
  authSlice.actions;
export const { setItemCount, incrementItemCount } =
  cartUISlice.actions;
export const { setConnected, setOrderUpdate, clearOrderUpdate } =
  socketSlice.actions;

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

// Typed hooks so components don't need manual generics
export const useAppDispatch: () => AppDispatch = useDispatch;
export const useAppSelector: TypedUseSelectorHook<RootState> =
  useSelector;
