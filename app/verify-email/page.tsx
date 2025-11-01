"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Header } from "@/components/Header";
import { Turnstile } from "@marsidev/react-turnstile";

export default function VerifyEmail() {
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<"loading" | "success" | "error">(
    "loading"
  );
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);

  useEffect(() => {
    const uid = searchParams.get("uuid");
    const token = searchParams.get("token");

    if (!uid || !token) {
      setStatus("error");
      setErrorMessage("Missing verification details in URL.");
      return;
    }

    if (!turnstileToken) return; // ✅ wait for Turnstile before calling API

    const verify = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/auth/verify_email`,
          {
            method: "POST",
            credentials: "include",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              uuid: uid,
              token,
              turnstile_token: turnstileToken,
            }),
          }
        );

        if (res.ok) {
          setStatus("success");
        } else {
          const data = await res.json().catch(() => ({}));
          setErrorMessage(data.message || "Verification failed.");
          setStatus("error");
        }
      } catch (err) {
        console.error(err);
        setStatus("error");
        setErrorMessage("Something went wrong contacting the server.");
      }
    };

    verify();
  }, [searchParams, turnstileToken]); // ✅ runs only when Turnstile succeeds

  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="flex-1 flex flex-col items-center justify-center text-center px-6">
        {status === "loading" && (
          <>
            <div className="text-lg font-medium mb-4 animate-pulse">
              Please complete verification to continue...
            </div>

            {/* ✅ Turnstile widget */}
            <Turnstile
              siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY!}
              onSuccess={(token) => setTurnstileToken(token)}
              className="mb-4"
            />
          </>
        )}

        {status === "success" && (
          <div className="flex flex-col items-center gap-3">
            <h1 className="text-2xl font-bold text-green-600">
              You're verified! ✅
            </h1>
            <p className="text-gray-600">
              Your account is now active. You can close this page or continue
              using Yaply.
            </p>
            <a
              href="/"
              className="mt-4 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md transition"
            >
              Go to homepage
            </a>
          </div>
        )}

        {status === "error" && (
          <div className="flex flex-col items-center gap-3">
            <h1 className="text-2xl font-bold text-red-600">
              Verification failed ❌
            </h1>
            <p className="text-gray-600">{errorMessage}</p>
            <a
              href="/"
              className="mt-4 bg-gray-700 hover:bg-gray-800 text-white px-4 py-2 rounded-md transition"
            >
              Go back
            </a>
          </div>
        )}
      </main>
    </div>
  );
}
