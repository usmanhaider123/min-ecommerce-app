"use client";

// ──────────────────────────────────────────────────────────────
// Products Page
// Features: search bar, category filter, price sort, paginated
// grid. All filters are managed in local state and passed to
// the useProducts hook which delegates to TanStack Query.
// ──────────────────────────────────────────────────────────────

import { useState } from "react";
import { PRODUCT_CATEGORIES } from "@commerce/shared";
import { useProducts } from "@/hooks/useQueries";
import { ProductCard } from "@/components/products/ProductCard";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";

export default function ProductsPage() {
  // ── Filter state ──────────────────────────────────────────
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [sortBy, setSortBy] = useState<string>("");
  const [page, setPage] = useState(1);
  const limit = 12;

  // ── Debounced search (simple approach) ────────────────────
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const handleSearchChange = (val: string) => {
    setSearch(val);
    setPage(1);
    // Simple debounce with timeout
    clearTimeout((globalThis as any).__searchTimer);
    (globalThis as any).__searchTimer = setTimeout(() => {
      setDebouncedSearch(val);
    }, 300);
  };

  // ── Fetch products with current filters ───────────────────
  const { data, isLoading, isError } = useProducts({
    page,
    limit,
    category: category || undefined,
    search: debouncedSearch || undefined,
    sortBy: (sortBy as any) || undefined,
  });

  const categoryOptions = [
    { value: "", label: "All Categories" },
    ...PRODUCT_CATEGORIES.map((c) => ({ value: c, label: c })),
  ];

  const sortOptions = [
    { value: "", label: "Default" },
    { value: "price_asc", label: "Price: Low → High" },
    { value: "price_desc", label: "Price: High → Low" },
    { value: "newest", label: "Newest First" },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page header */}
      <div>
        <h1 className="font-display font-bold text-3xl text-surface-900">Products</h1>
        <p className="text-surface-400 mt-1">
          {data?.meta.total ?? 0} items available
        </p>
      </div>

      {/* Filters bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Search */}
        <div className="flex-1">
          <Input
            placeholder="Search products..."
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
            aria-label="Search products"
          />
        </div>

        {/* Category filter */}
        <Select
          options={categoryOptions}
          value={category}
          onChange={(e) => { setCategory(e.target.value); setPage(1); }}
          aria-label="Filter by category"
        />

        {/* Sort */}
        <Select
          options={sortOptions}
          value={sortBy}
          onChange={(e) => { setSortBy(e.target.value); setPage(1); }}
          aria-label="Sort products"
        />
      </div>

      {/* Product grid */}
      {isLoading ? (
        <Spinner className="py-20" size="lg" />
      ) : isError ? (
        <div className="text-center py-20">
          <p className="text-red-500">Failed to load products. Please try again.</p>
        </div>
      ) : !data?.data.length ? (
        <div className="text-center py-20">
          <svg className="w-16 h-16 mx-auto text-surface-200 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <p className="text-surface-400">No products found matching your criteria.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {data.data.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {/* Pagination */}
          {data.meta.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-4">
              <Button
                variant="secondary"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </Button>

              <div className="flex items-center gap-1">
                {Array.from({ length: data.meta.totalPages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors ${
                      p === page
                        ? "bg-brand-600 text-white shadow-sm"
                        : "text-surface-500 hover:bg-surface-100"
                    }`}
                    aria-label={`Go to page ${p}`}
                    aria-current={p === page ? "page" : undefined}
                  >
                    {p}
                  </button>
                ))}
              </div>

              <Button
                variant="secondary"
                size="sm"
                disabled={page >= data.meta.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
