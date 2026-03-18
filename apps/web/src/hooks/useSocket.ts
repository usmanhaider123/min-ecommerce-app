// ──────────────────────────────────────────────────────────────
// src/hooks/useSocket.ts
// Manages a single Socket.IO connection per session.
//
// The socket connects when the user is authenticated and
// disconnects on logout. All events flow through Redux so any
// component can react to realtime updates.
// ──────────────────────────────────────────────────────────────

"use client";

import { useEffect, useRef, useCallback } from "react";
import { io, Socket } from "socket.io-client";
import { SOCKET_EVENTS } from "@commerce/shared";
import type { OrderStatusUpdatedEvent, OrderCreatedEvent } from "@commerce/shared";
import { useAppDispatch, useAppSelector } from "./useStore";
import { setConnected, setOrderUpdate } from "@/store";

const WS_URL = process.env.NEXT_PUBLIC_WS_URL ?? "http://localhost:4000";

/**
 * useSocket — call once in the app layout to establish the
 * connection. Returns helpers to join/leave order rooms.
 */
export function useSocket() {
  const dispatch = useAppDispatch();
  const token = useAppSelector((s) => s.auth.token);
  const socketRef = useRef<Socket | null>(null);

  // ── Connect / disconnect based on auth state ──────────────
  useEffect(() => {
    // Don't connect if not authenticated
    if (!token) {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
        dispatch(setConnected(false));
      }
      return;
    }

    // Create the socket connection with JWT auth
    const socket = io(WS_URL, {
      auth: { token },
      transports: ["websocket", "polling"], // prefer WS, fallback to polling
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
    });

    socketRef.current = socket;

    // ── Connection events ─────────────────────────────────────
    socket.on("connect", () => {
      console.log("🔌 Socket connected");
      dispatch(setConnected(true));
    });

    socket.on("disconnect", () => {
      console.log("🔌 Socket disconnected");
      dispatch(setConnected(false));
    });

    // ── Business events ───────────────────────────────────────
    socket.on(
      SOCKET_EVENTS.ORDER_CREATED,
      (data: OrderCreatedEvent) => {
        console.log("📦 Order created:", data);
      }
    );

    socket.on(
      SOCKET_EVENTS.ORDER_STATUS_UPDATED,
      (data: OrderStatusUpdatedEvent) => {
        console.log("🔄 Order status updated:", data);
        dispatch(setOrderUpdate(data));
      }
    );

    // ── Cleanup on unmount or token change ────────────────────
    return () => {
      socket.disconnect();
      socketRef.current = null;
      dispatch(setConnected(false));
    };
  }, [token, dispatch]);

  // ── Helpers for joining/leaving order rooms ─────────────────
  const joinOrderRoom = useCallback((orderId: string) => {
    socketRef.current?.emit(SOCKET_EVENTS.JOIN_ORDER_ROOM, orderId);
  }, []);

  const leaveOrderRoom = useCallback((orderId: string) => {
    socketRef.current?.emit(SOCKET_EVENTS.LEAVE_ORDER_ROOM, orderId);
  }, []);

  return { joinOrderRoom, leaveOrderRoom };
}
