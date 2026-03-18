"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAddToCart } from "@/hooks/useQueries";
import { useAppSelector } from "@/hooks/useStore";
import { Button } from "@/components/ui/Button";
import type { Product } from "@commerce/shared";

// ──────────────────────────────────────────────────────────────
// ProductCard — displays a single product in the grid.
// Handles add-to-cart with loading state. Links to detail page.
// ──────────────────────────────────────────────────────────────

export function ProductCard({ product }: { product: Product }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const addToCart = useAddToCart();
  const user = useAppSelector((s) => s.auth.user);

  return (
    <div className="card group overflow-hidden hover:shadow-md hover:shadow-surface-900/10 transition-all duration-300">
      {/* Image */}
      <Link href={`/products/${product.id}`} className="block aspect-[4/3] overflow-hidden">
        <img
          src={product.imageUrl}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
      </Link>

      {/* Content */}
      <div className="p-4 space-y-2">
        {/* Category badge */}
        <span className="badge bg-brand-50 text-brand-700">
          {product.category}
        </span>

        <Link href={`/products/${product.id}`}>
          <h3 className="font-medium text-surface-800 line-clamp-1 hover:text-brand-600 transition-colors">
            {product.name}
          </h3>
        </Link>

        <p className="text-xs text-surface-400 line-clamp-2">
          {product.description}
        </p>

        <div className="flex items-center justify-between pt-2">
          <span className="text-lg font-display font-bold text-surface-900">
            ${product.price.toFixed(2)}
          </span>

          {mounted && user && (
            <Button
              variant="primary"
              size="sm"
              isLoading={addToCart.isPending}
              onClick={() => addToCart.mutate({ productId: product.id, quantity: 1 })}
              disabled={product.stock === 0}
            >
              {product.stock === 0 ? "Sold Out" : "Add"}
            </Button>
          )}
        </div>

        {product.stock > 0 && product.stock <= 5 && (
          <p className="text-xs text-amber-600 font-medium">
            Only {product.stock} left!
          </p>
        )}
      </div>
    </div>
  );
}
