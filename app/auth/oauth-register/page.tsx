"use client";
import { useEffect, useRef, useState } from "react";
import { RiCloseLine, RiEyeLine, RiEyeOffLine } from "react-icons/ri";
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile";

export default function OAuthRegisterPopup() {
  const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL;
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const turnstileRef = useRef<TurnstileInstance | undefined>(undefined);

  useEffect(() => {
    // Consistent theme application
    const savedTheme =
      localStorage.getItem("theme") ||
      (window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light");
    document.documentElement.className = savedTheme;
    window.document.title = "Yaply | Complete Registration";
  }, []);

  const redirectToDashboard = () => {
    // Renamed for clarity
    window.location.href = "/dashboard";
  };

  const handleRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    const passwordInput = document.querySelector(
      "#password"
    ) as HTMLInputElement;
    const confirmPasswordInput = document.querySelector(
      "#confirm-password"
    ) as HTMLInputElement;
    const errorElement = document.querySelector(
      "#error"
    ) as HTMLParagraphElement;

    const password = passwordInput?.value;
    const confirm_password = confirmPasswordInput?.value;

    if (errorElement) errorElement.innerText = "";

    if (!password || !confirm_password) {
      if (errorElement) errorElement.innerText = "Please fill in all fields.";
      return;
    }

    if (password !== confirm_password) {
      if (errorElement) errorElement.innerText = "Passwords do not match.";
      return;
    }

    if (!turnstileToken) {
      if (errorElement)
        errorElement.innerText =
          "Please wait for our anti-bot verification to complete.";
      return;
    }

    const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d!@#$%^&*(),.?":{}|<>_\-]{8,100}$/;
    if (!passwordRegex.test(password)) {
      if (errorElement)
        errorElement.innerText =
          "Password must be at least 8 characters long and contain at least one letter and one number.";
      return;
    }

    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get("token");

    if (!token) {
      if (errorElement)
        errorElement.innerText =
          "Invalid registration link. Please try logging in again.";
      // Consider redirecting to login or home here
      // window.location.href = "/login";
      return;
    }

    fetch(`${BACKEND_URL}/api/auth/oauth/finish`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ token, password, turnstileToken: turnstileToken }),
    })
      .then(async (response) => {
        if (response.ok) {
          redirectToDashboard();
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
          errorElement.innerText =
            "A network error occurred. Please try again later.";
        }
      });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background text-foreground p-4">
      <div className="relative bg-card p-6 pt-10 rounded-lg shadow-xl w-full max-w-sm border border-border">
        {/* The close button now redirects to dashboard, consider if this is the desired UX if they close before completing */}
        <button
          onClick={redirectToDashboard}
          className="absolute top-3 right-3 p-1 rounded-full text-muted-foreground hover:text-foreground hover:bg-accent transition-all duration-150 ease-in-out hover:scale-110 focus:outline-none focus:ring-2 focus:ring-ring"
          aria-label="Close and go to dashboard"
        >
          <RiCloseLine size={20} />
        </button>

        <h2 className="text-xl font-semibold mb-2 text-center text-foreground">
          Complete Registration
        </h2>
        <p className="text-sm text-muted-foreground text-center mb-6">
          Choose a secure password for your new Yaply account.
        </p>

        <form className="space-y-5" onSubmit={handleRegistration}>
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
              className="absolute inset-y-0 right-0 top-6 flex items-center px-3 text-muted-foreground hover:text-foreground focus:outline-none focus:ring-1 focus:ring-ring rounded-r-md transition-colors duration-150"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? (
                <RiEyeOffLine size={20} />
              ) : (
                <RiEyeLine size={20} />
              )}
            </button>
          </div>

          <div className="relative">
            <label
              htmlFor="confirm-password"
              className="block text-sm font-medium text-muted-foreground mb-1"
            >
              Confirm Password
            </label>
            <input
              id="confirm-password"
              type={showConfirmPassword ? "text" : "password"}
              placeholder="••••••••"
              className="w-full border border-input rounded-md px-3 py-2 pr-10 bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-ring transition-colors duration-150"
              required
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute inset-y-0 right-0 top-6 flex items-center px-3 text-muted-foreground hover:text-foreground focus:outline-none focus:ring-1 focus:ring-ring rounded-r-md transition-colors duration-150"
              aria-label={
                showConfirmPassword
                  ? "Hide confirmation password"
                  : "Show confirmation password"
              }
            >
              {showConfirmPassword ? (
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
            className="w-full bg-primary text-primary-foreground py-2 px-4 rounded-md font-medium transition-all duration-150 ease-in-out hover:opacity-90 hover:scale-[1.03] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-ring focus:ring-offset-background"
          >
            Finish Registration
          </button>
        </form>
      </div>
    </div>
  );
}
