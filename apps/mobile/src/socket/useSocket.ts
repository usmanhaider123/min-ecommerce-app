// ──────────────────────────────────────────────────────────────
// src/socket/useSocket.ts
// Manages a single Socket.IO connection per authenticated session.
//
// Mirrors the web app's useSocket.ts:
// - Connects when a JWT is present in Redux
// - Dispatches order events to Redux
// - Exposes joinOrderRoom / leaveOrderRoom helpers
// ──────────────────────────────────────────────────────────────

import Constants from "expo-constants";
import { useEffect, useRef, useCallback } from "react";
import { io, Socket } from "socket.io-client";
import { SOCKET_EVENTS } from "@commerce/shared";
import type {
  OrderStatusUpdatedEvent,
  OrderCreatedEvent,
} from "@commerce/shared";
import { useAppDispatch, useAppSelector } from "../store";
import { setConnected, setOrderUpdate } from "../store";

function resolveWsUrl(): string {
  if (process.env.EXPO_PUBLIC_WS_URL) {
    return process.env.EXPO_PUBLIC_WS_URL;
  }
  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri) {
    const host = hostUri.split(":")[0];
    return `http://${host}:4000`;
  }
  return "http://localhost:4000";
}

const WS_URL = resolveWsUrl();

export function useSocket() {
  const dispatch = useAppDispatch();
  const token = useAppSelector((s) => s.auth.token);
  const socketRef = useRef<Socket | null>(null);

  // ── Connect / disconnect based on auth state ──────────────
  useEffect(() => {
    if (!token) {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
        dispatch(setConnected(false));
      }
      return;
    }

    // Create Socket.IO connection with JWT auth
    const socket = io(WS_URL, {
      auth: { token },
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      console.log("[Socket] Connected");
      dispatch(setConnected(true));
    });

    socket.on("disconnect", () => {
      console.log("[Socket] Disconnected");
      dispatch(setConnected(false));
    });

    socket.on("connect_error", (err) => {
      console.warn("[Socket] Connection error:", err.message);
    });

    // ── Business events ─────────────────────────────────────
    socket.on(
      SOCKET_EVENTS.ORDER_CREATED,
      (data: OrderCreatedEvent) => {
        console.log("[Socket] Order created:", data.orderId);
      }
    );

    socket.on(
      SOCKET_EVENTS.ORDER_STATUS_UPDATED,
      (data: OrderStatusUpdatedEvent) => {
        console.log(
          "[Socket] Status update:",
          data.orderId,
          data.previousStatus,
          "→",
          data.newStatus
        );
        dispatch(setOrderUpdate(data));
      }
    );

    return () => {
      socket.disconnect();
      socketRef.current = null;
      dispatch(setConnected(false));
    };
  }, [token, dispatch]);

  // ── Room helpers ──────────────────────────────────────────
  const joinOrderRoom = useCallback((orderId: string) => {
    socketRef.current?.emit(SOCKET_EVENTS.JOIN_ORDER_ROOM, orderId);
  }, []);

  const leaveOrderRoom = useCallback((orderId: string) => {
    socketRef.current?.emit(SOCKET_EVENTS.LEAVE_ORDER_ROOM, orderId);
  }, []);

  return { joinOrderRoom, leaveOrderRoom };
}
