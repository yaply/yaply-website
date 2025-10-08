// components/PurchaseButton.tsx
import React, { useState } from "react";

interface PurchaseButtonProps {
  userId: string;
  price: number;
}

export default function PurchaseButton({ userId, price }: PurchaseButtonProps) {
  const [loading, setLoading] = useState(false);

  async function handleBuy() {
    try {
      setLoading(true);
      // If your Node backend is at a different origin, use NEXT_PUBLIC_API_URL
      const apiUrl = process.env.NEXT_PUBLIC_BACKEND_URL ?? "";
      const res = await fetch(`${apiUrl}/create-checkout-session`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          unitAmount: price,
          userId: userId,
        }),
      });
      const json = await res.json();
      if (json.url) {
        window.location.href = json.url; // redirect to Stripe Checkout
      } else {
        console.error("No checkout url:", json);
        setLoading(false);
      }
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  }

  return (
    <button onClick={handleBuy} disabled={loading} className="w-full px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/80 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
      {loading ? "Redirecting…" : `Purchase`}
    </button>
  );
}
