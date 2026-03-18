"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from "@/hooks/useStore";
import { clearCredentials, toggleDrawer } from "@/store";

// ──────────────────────────────────────────────────────────────
// Navbar — top navigation bar with auth state, cart badge,
// and responsive layout.
// ──────────────────────────────────────────────────────────────

export function Navbar() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth.user);
  const itemCount = useAppSelector((s) => s.cartUI.itemCount);
  const isConnected = useAppSelector((s) => s.socket.isConnected);
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  const handleLogout = () => {
    dispatch(clearCredentials());
    router.push("/login");
  };

  return (
    <nav className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-surface-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/products" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center shadow-md shadow-brand-600/30 group-hover:shadow-lg group-hover:shadow-brand-600/40 transition-shadow">
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
            </div>
            <span className="font-display font-bold text-lg text-surface-900 tracking-tight">
              Storefront
            </span>
          </Link>

          {/* Nav links */}
          <div className="flex items-center gap-2">
            <Link href="/products" className="btn-ghost text-sm">
              Products
            </Link>

            {mounted && user ? (
              <>
                <Link href="/orders" className="btn-ghost text-sm">
                  Orders
                </Link>

                {/* Cart button with badge */}
                <button
                  onClick={() => dispatch(toggleDrawer())}
                  className="btn-ghost relative text-sm"
                  aria-label={`Shopping cart with ${itemCount} items`}
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" />
                  </svg>
                  {itemCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-brand-600 text-white text-[10px] font-bold flex items-center justify-center shadow-sm">
                      {itemCount > 99 ? "99+" : itemCount}
                    </span>
                  )}
                </button>

                {/* Socket status indicator */}
                <div
                  className={`w-2 h-2 rounded-full ${isConnected ? "bg-emerald-400" : "bg-surface-300"}`}
                  title={isConnected ? "Realtime connected" : "Disconnected"}
                />

                {/* User menu */}
                <span className="text-sm text-surface-500 hidden sm:inline">
                  {user.name}
                </span>
                <button onClick={handleLogout} className="btn-ghost text-sm text-red-600">
                  Logout
                </button>
              </>
            ) : mounted ? (
              <>
                <Link href="/login" className="btn-ghost text-sm">Login</Link>
                <Link href="/register" className="btn-primary text-sm">Sign Up</Link>
              </>
            ) : null}
          </div>
        </div>
      </div>
    </nav>
  );
}
