// pages/success.tsx
"use client";
import { Suspense } from "react";
import { CheckoutSuccessContent } from "./suspense-content";

export default function SuccessPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <CheckoutSuccessContent />
    </Suspense>
  );
}
