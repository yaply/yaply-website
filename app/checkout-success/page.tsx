// pages/success.tsx
"use client";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Header } from "@/components/Header";
import Link from "next/link";

export default function SuccessPage() {
  const searchParams = useSearchParams();
  const session_id = searchParams.get("session_id");
  const [message, setMessage] = useState("Verifying payment...");

  useEffect(() => {
    if (!session_id) return;
    (async () => {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_BACKEND_URL ?? "";
        const r = await fetch(`${apiUrl}/verify-session?session_id=${session_id}`);
        const json = await r.json();
        if (json.session?.payment_status === "paid") {
          setMessage("✅ Payment confirmed — cosmetic will be unlocked shortly.");
        } else {
          setMessage("Payment not yet confirmed. The server will unlock the cosmetic when webhook arrives.");
        }
      } catch (err) {
        setMessage("Error verifying session. Check console.");
        console.error(err);
      }
    })();
  }, [session_id]);

    const isConfirmed = message.startsWith("✅");

    return (
        <>
            <Header />
            <div
                style={{
                    minHeight: "80vh",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                }}
            >
                {isConfirmed && (
                    <div style={{ fontSize: "4rem", marginBottom: "1rem" }}>✅</div>
                )}
                <h1 style={{ fontSize: "2rem", textAlign: "center", marginBottom: "1rem" }}>
                    {message}
                </h1>
                {isConfirmed && (
                    <>
                        <div style={{ textAlign: "center", marginBottom: "1rem" }}>
                            <strong>Thank you for your purchase.</strong>
                            <br />
                            Go back to the <b>Cosmetics</b> tab in your <b>Settings</b> menu to manage your new cosmetic.
                        </div>
                        <Link href="/settings">
                            <button
                                style={{
                                    padding: "0.75rem 2rem",
                                    fontSize: "1rem",
                                    borderRadius: "0.5rem",
                                    background: "#222",
                                    color: "#fff",
                                    border: "none",
                                    cursor: "pointer",
                                }}
                            >
                                Go to Settings
                            </button>
                        </Link>
                    </>
                )}
            </div>
        </>
    );
}
