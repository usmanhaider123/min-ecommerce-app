"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart, useUpdateCartItem, useRemoveCartItem } from "@/hooks/useQueries";
import { useAppSelector } from "@/hooks/useStore";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";

export default function CartPage() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const user = useAppSelector((s) => s.auth.user);
  const { data: cart, isLoading } = useCart();
  const updateItem = useUpdateCartItem();
  const removeItem = useRemoveCartItem();

  if (!mounted || isLoading) return <Spinner className="py-20" size="lg" />;

  if (!user) {
    return (
      <div className="text-center py-20 animate-fade-in">
        <p className="text-surface-500 mb-4">Please sign in to view your cart.</p>
        <Link href="/login" className="btn-primary">Sign In</Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto animate-fade-in">
      <h1 className="font-display font-bold text-3xl text-surface-900 mb-8">Shopping Cart</h1>

      {!cart?.items.length ? (
        <div className="card p-12 text-center">
          <svg className="w-20 h-20 mx-auto text-surface-200 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
          </svg>
          <p className="text-surface-400 mb-6">Your cart is empty</p>
          <Link href="/products" className="btn-primary">Browse Products</Link>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Items */}
          <div className="card divide-y divide-surface-100">
            {cart.items.map((item) => (
              <div key={item.id} className="flex gap-5 p-5">
                <img
                  src={item.product.imageUrl}
                  alt={item.product.name}
                  className="w-24 h-24 rounded-xl object-cover flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <Link href={`/products/${item.productId}`} className="font-medium text-surface-800 hover:text-brand-600 transition-colors">
                    {item.product.name}
                  </Link>
                  <p className="text-sm text-surface-400 mt-0.5">{item.product.category}</p>
                  <p className="text-brand-600 font-semibold mt-1">${item.product.price.toFixed(2)}</p>

                  <div className="flex items-center gap-3 mt-3">
                    <div className="flex items-center border border-surface-200 rounded-lg">
                      <button
                        onClick={() =>
                          item.quantity > 1
                            ? updateItem.mutate({ itemId: item.id, quantity: item.quantity - 1 })
                            : removeItem.mutate(item.id)
                        }
                        className="px-3 py-1.5 text-surface-500 hover:bg-surface-50 rounded-l-lg transition-colors"
                        aria-label="Decrease quantity"
                      >
                        −
                      </button>
                      <span className="px-4 py-1.5 text-sm font-medium border-x border-surface-200">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateItem.mutate({ itemId: item.id, quantity: item.quantity + 1 })}
                        className="px-3 py-1.5 text-surface-500 hover:bg-surface-50 rounded-r-lg transition-colors"
                        aria-label="Increase quantity"
                      >
                        +
                      </button>
                    </div>

                    <button
                      onClick={() => removeItem.mutate(item.id)}
                      className="text-sm text-red-500 hover:text-red-600 font-medium"
                    >
                      Remove
                    </button>

                    <span className="ml-auto font-display font-semibold text-surface-900">
                      ${(item.product.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-surface-500">Subtotal ({cart.items.reduce((s, i) => s + i.quantity, 0)} items)</span>
              <span className="font-display font-bold text-2xl text-surface-900">
                ${cart.total.toFixed(2)}
              </span>
            </div>
            <Link href="/checkout" className="btn-primary w-full text-center block">
              Proceed to Checkout
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
