// ──────────────────────────────────────────────────────────────
// src/hooks/useStore.ts
// Typed Redux hooks. Use these instead of raw useSelector /
// useDispatch to get full type inference.
// ──────────────────────────────────────────────────────────────

import { useSelector, useDispatch, TypedUseSelectorHook } from "react-redux";
import type { RootState, AppDispatch } from "@/store";

export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
