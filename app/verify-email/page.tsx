"use client";

import { Suspense } from "react";
import { VerifyEmail } from "./VerifyEmailContent";

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className="text-center mt-10">Loading...</div>}>
      <VerifyEmail />
    </Suspense>
  );
}