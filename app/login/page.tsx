"use client";
import { useEffect, useRef, useState } from "react";
import { FcGoogle } from "react-icons/fc";
import { FaDiscord, FaFacebook } from "react-icons/fa";
import { RiEyeLine, RiEyeOffLine, RiHome2Line } from "react-icons/ri";
import Link from "next/link";
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile";

export default function Login() {
  const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL;
  const [showPassword, setShowPassword] = useState(false);

  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const turnstileRef = useRef<TurnstileInstance | undefined>(undefined);

  useEffect(() => {
    // const savedTheme = localStorage.getItem('theme') ||
    //                    (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    // document.documentElement.className = savedTheme; // REMOVE OR COMMENT OUT THIS LINE
    window.document.title = "Login | Yaply";
  }, []);

  const handleOAuthLogin = (provider: string) => {
    const state = encodeURIComponent(JSON.stringify({ from: "landing" }));
    window.location.href = `${BACKEND_URL}/api/auth/oauth/${provider}?state=${state}`;
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const email = (
      document.querySelector('input[type="email"]') as HTMLInputElement
    )?.value;
    const password = (document.querySelector("#password") as HTMLInputElement)
      ?.value;
    const errorElement = document.querySelector(
      "#error"
    ) as HTMLParagraphElement;

    if (!email || !password) {
      if (errorElement) errorElement.innerText = "Please fill in all fields.";
      return;
    }
    if (!turnstileToken) {
      if (errorElement)
        errorElement.innerText =
          "Please wait for our anti-bot verification to complete.";
      return;
    }

    if (errorElement) errorElement.innerText = "";

    fetch(`${BACKEND_URL}/api/auth/login`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, turnstileToken: turnstileToken }),
    })
      .then(async (response) => {
        if (response.ok) {
          window.location.href = `/dashboard`;
        } else {
          turnstileRef.current?.reset();
          setTurnstileToken(null);

          const error = await response.json();
          if (errorElement) {
            errorElement.innerText =
              error.message || "An error occurred. Please try again later.";
          }
        }
      })
      .catch(() => {
        if (errorElement) {
          errorElement.innerText = "An error occurred. Please try again later.";
        }
      });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background text-foreground p-4">
      {/* Use bg-card for the card background, text-card-foreground for its text if needed */}
      <div className="relative bg-card p-6 pt-10 rounded-lg shadow-xl w-full max-w-sm border border-border">
        <Link href="/" legacyBehavior>
          <a
            className="absolute top-3 left-3 px-2 py-1 text-xs rounded-md text-muted-foreground/70 hover:text-foreground/80 hover:bg-accent/70 opacity-75 hover:opacity-100 transition-all duration-150 focus:outline-none focus:ring-1 focus:ring-ring focus:opacity-100"
            aria-label="Go to homepage"
          >
            <RiHome2Line size={16} className="inline mr-1 -mt-px" />
            Home
          </a>
        </Link>

        <h2 className="text-xl font-semibold mb-6 text-center text-foreground">
          Login to Yaply
        </h2>

        <form className="space-y-5" onSubmit={handleLogin}>
          <div>
            {/* Use text-muted-foreground for less prominent labels */}
            <label
              htmlFor="email"
              className="block text-sm font-medium text-muted-foreground mb-1"
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              placeholder="you@example.com"
              // Use bg-background or bg-input for input background, text-foreground for text, placeholder:text-muted-foreground
              className="w-full border border-input rounded-md px-3 py-2 bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-ring transition-colors duration-150"
              required
            />
          </div>
          <div className="relative">
            <label
              htmlFor="password"
              className="block text-sm font-medium text-muted-foreground mb-1"
            >
              Password
            </label>
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              className="w-full border border-input rounded-md px-3 py-2 pr-10 bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-ring transition-colors duration-150"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-0 top-6 flex items-center px-3 text-muted-foreground hover:text-foreground focus:outline-none focus:ring-1 focus:ring-ring rounded-r-md transition-all duration-150 ease-in-out"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? (
                <RiEyeOffLine size={20} />
              ) : (
                <RiEyeLine size={20} />
              )}
            </button>
          </div>

          <p
            className="text-destructive text-sm min-h-[1.25rem]"
            id="error"
          ></p>

          <div className="flex justify-center mb-2">
            <Turnstile
              ref={turnstileRef}
              siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY!}
              onSuccess={(token) => setTurnstileToken(token)}
            />
          </div>

          <button
            type="submit"
            // Use bg-primary and text-primary-foreground for primary buttons
            className="w-full bg-primary text-primary-foreground py-2 px-4 rounded-md font-medium transition-all duration-150 ease-in-out hover:opacity-90 hover:scale-[1.03] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-ring focus:ring-offset-background"
          >
            Login
          </button>
        </form>

        <div className="my-6 flex items-center">
          <div className="h-px bg-border flex-1" />
          <span className="px-3 text-xs text-muted-foreground uppercase">
            Or continue with
          </span>
          <div className="h-px bg-border flex-1" />
        </div>

        <div className="space-y-3">
          {/* For secondary/outline buttons, use border-border, text-foreground, hover:bg-accent or hover:bg-muted */}
          <button
            onClick={() => handleOAuthLogin("google")}
            className="w-full flex items-center justify-center gap-3 border border-border py-2 px-4 rounded-md text-foreground transition-all duration-150 ease-in-out hover:bg-accent hover:text-accent-foreground hover:scale-[1.02] focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-ring focus:ring-offset-background"
          >
            <FcGoogle size={20} />
            <span className="text-sm font-medium">Google</span>
          </button>
          <button
            onClick={() => handleOAuthLogin("discord")}
            className="w-full flex items-center justify-center gap-3 border border-border py-2 px-4 rounded-md text-foreground transition-all duration-150 ease-in-out hover:bg-accent hover:text-accent-foreground hover:scale-[1.02] focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-ring focus:ring-offset-background"
          >
            <FaDiscord size={20} className="text-[#5865F2]" />
            <span className="text-sm font-medium">Discord</span>
          </button>
          <button
            onClick={() => handleOAuthLogin("facebook")}
            className="w-full flex items-center justify-center gap-3 border border-border py-2 px-4 rounded-md text-foreground transition-all duration-150 ease-in-out hover:bg-accent hover:text-accent-foreground hover:scale-[1.02] focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-ring focus:ring-offset-background"
          >
            <FaFacebook size={20} className="text-[#1877F2]" />
            <span className="text-sm font-medium">Facebook</span>
          </button>
        </div>

        <div className="mt-6 text-center text-sm">
          <span className="text-muted-foreground">
            Don&apos;t have an account?{" "}
          </span>
          <a
            href="/register"
            className="font-medium text-primary hover:underline focus:outline-none focus:ring-1 focus:ring-ring rounded focus:ring-offset-background"
          >
            Register
          </a>
        </div>
      </div>
    </div>
  );
}
