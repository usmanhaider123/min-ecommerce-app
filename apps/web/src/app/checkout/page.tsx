"use client";

// ──────────────────────────────────────────────────────────────
// Checkout Page
// Two-column layout: shipping form (left) + order summary (right).
// Uses React Hook Form with the shared checkoutSchema for
// validation. On success, navigates to the new order's tracking.
// ──────────────────────────────────────────────────────────────

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { checkoutSchema, type CheckoutInput } from "@commerce/shared";
import { useCart, useCheckout } from "@/hooks/useQueries";
import { useAppSelector } from "@/hooks/useStore";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";

export default function CheckoutPage() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const router = useRouter();
  const user = useAppSelector((s) => s.auth.user);
  const { data: cart, isLoading: cartLoading } = useCart();
  const checkout = useCheckout();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CheckoutInput>({
    resolver: zodResolver(checkoutSchema),
  });

  const onSubmit = async (data: CheckoutInput) => {
    const order = await checkout.mutateAsync(data);
    // Navigate to the new order's tracking page
    router.push(`/orders/${order.id}`);
  };

  if (!mounted || cartLoading) return <Spinner className="py-20" size="lg" />;

  if (!user) {
    return (
      <div className="text-center py-20 animate-fade-in">
        <p className="text-surface-500 mb-4">Please sign in to checkout.</p>
        <Link href="/login" className="btn-primary">Sign In</Link>
      </div>
    );
  }

  if (!cart?.items.length) {
    return (
      <div className="text-center py-20 animate-fade-in">
        <p className="text-surface-500 mb-4">Your cart is empty.</p>
        <Link href="/products" className="btn-primary">Browse Products</Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto animate-fade-in">
      <h1 className="font-display font-bold text-3xl text-surface-900 mb-8">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Shipping form (3/5 width) */}
        <div className="lg:col-span-3">
          <div className="card p-6">
            <h2 className="font-display font-semibold text-lg text-surface-900 mb-5">
              Shipping Information
            </h2>

            <form id="checkout-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <Input
                label="Shipping Address"
                placeholder="123 Main St, City, State, ZIP"
                error={errors.shippingAddress?.message}
                {...register("shippingAddress")}
              />

              <Input
                label="Contact Phone"
                type="tel"
                placeholder="+1 (555) 123-4567"
                error={errors.contactPhone?.message}
                {...register("contactPhone")}
              />

              {/* Simulated payment section */}
              <div className="mt-6 p-4 rounded-xl bg-surface-50 border border-surface-100">
                <div className="flex items-center gap-2 mb-2">
                  <svg className="w-5 h-5 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                  <span className="font-medium text-surface-700 text-sm">Test Mode</span>
                </div>
                <p className="text-xs text-surface-400">
                  Payment is simulated. No real charges will be made. The order
                  will automatically progress through statuses after checkout.
                </p>
              </div>
            </form>
          </div>
        </div>

        {/* Order summary (2/5 width) */}
        <div className="lg:col-span-2">
          <div className="card p-6 sticky top-24">
            <h2 className="font-display font-semibold text-lg text-surface-900 mb-4">
              Order Summary
            </h2>

            {/* Items */}
            <div className="space-y-3 mb-4">
              {cart.items.map((item) => (
                <div key={item.id} className="flex items-center gap-3">
                  <img
                    src={item.product.imageUrl}
                    alt={item.product.name}
                    className="w-12 h-12 rounded-lg object-cover"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-surface-800 truncate">
                      {item.product.name}
                    </p>
                    <p className="text-xs text-surface-400">Qty: {item.quantity}</p>
                  </div>
                  <span className="text-sm font-medium text-surface-700">
                    ${(item.product.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t border-surface-100 pt-4 space-y-2">
              <div className="flex justify-between text-sm text-surface-500">
                <span>Subtotal</span>
                <span>${cart.total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm text-surface-500">
                <span>Shipping</span>
                <span className="text-emerald-600">Free</span>
              </div>
              <div className="flex justify-between font-display font-bold text-lg text-surface-900 pt-2 border-t border-surface-100">
                <span>Total</span>
                <span>${cart.total.toFixed(2)}</span>
              </div>
            </div>

            <Button
              type="submit"
              form="checkout-form"
              className="w-full mt-5"
              size="lg"
              isLoading={checkout.isPending}
            >
              Place Order — ${cart.total.toFixed(2)}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
