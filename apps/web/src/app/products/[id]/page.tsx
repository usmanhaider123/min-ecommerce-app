"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useProduct, useAddToCart } from "@/hooks/useQueries";
import { useAppSelector } from "@/hooks/useStore";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";

// ──────────────────────────────────────────────────────────────
// Product Detail Page
// Displays full product information, stock status, and an
// add-to-cart button. Uses Next.js 15 params via React.use().
// ──────────────────────────────────────────────────────────────

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const { id } = use(params);
  const { data: product, isLoading, isError } = useProduct(id);
  const addToCart = useAddToCart();
  const user = useAppSelector((s) => s.auth.user);

  if (isLoading) return <Spinner className="py-20" size="lg" />;

  if (isError || !product) {
    return (
      <div className="text-center py-20">
        <p className="text-red-500 mb-4">Product not found.</p>
        <Link href="/products" className="btn-secondary">
          Back to Products
        </Link>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-surface-400 mb-6">
        <Link href="/products" className="hover:text-brand-600 transition-colors">
          Products
        </Link>
        <span>/</span>
        <span className="text-surface-600 truncate">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Image */}
        <div className="aspect-square rounded-2xl overflow-hidden bg-surface-100">
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Product info */}
        <div className="space-y-6">
          <div>
            <span className="badge bg-brand-50 text-brand-700 mb-3">
              {product.category}
            </span>
            <h1 className="font-display font-bold text-3xl text-surface-900 mt-2">
              {product.name}
            </h1>
          </div>

          <p className="text-lg text-surface-500 leading-relaxed">
            {product.description}
          </p>

          {/* Price */}
          <div className="flex items-baseline gap-2">
            <span className="font-display font-bold text-4xl text-surface-900">
              ${product.price.toFixed(2)}
            </span>
          </div>

          {/* Stock status */}
          <div className="flex items-center gap-2">
            <div
              className={`w-2.5 h-2.5 rounded-full ${
                product.stock > 10
                  ? "bg-emerald-400"
                  : product.stock > 0
                  ? "bg-amber-400"
                  : "bg-red-400"
              }`}
            />
            <span className="text-sm text-surface-500">
              {product.stock > 10
                ? "In Stock"
                : product.stock > 0
                ? `Only ${product.stock} left`
                : "Out of Stock"}
            </span>
          </div>

          {/* Actions */}
          {mounted && user ? (
            <div className="flex gap-3 pt-2">
              <Button
                size="lg"
                className="flex-1"
                isLoading={addToCart.isPending}
                disabled={product.stock === 0}
                onClick={() =>
                  addToCart.mutate({ productId: product.id, quantity: 1 })
                }
              >
                {product.stock === 0 ? "Out of Stock" : "Add to Cart"}
              </Button>
            </div>
          ) : mounted ? (
            <div className="p-4 rounded-xl bg-surface-50 border border-surface-100">
              <p className="text-sm text-surface-500">
                <Link href="/login" className="text-brand-600 font-medium hover:text-brand-700">
                  Sign in
                </Link>{" "}
                to add items to your cart.
              </p>
            </div>
          ) : null}

          {/* Product meta */}
          <div className="border-t border-surface-100 pt-6 space-y-3">
            <div className="flex items-center gap-3 text-sm text-surface-500">
              <svg className="w-5 h-5 text-surface-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
              Free shipping on orders over $100
            </div>
            <div className="flex items-center gap-3 text-sm text-surface-500">
              <svg className="w-5 h-5 text-surface-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              30-day return policy
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
