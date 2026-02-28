"use client";

import { Header } from "@/components/Header";
import React, {
  useState,
  ReactNode,
  useRef,
  useEffect,
  Suspense,
  useMemo,
  useCallback,
  memo,
} from "react";
import Image from "next/image";
import {
  User,
  Shield,
  LockKeyhole,
  LucideIcon,
  Palette,
  Sparkles,
  Eye,
  Crown,
} from "lucide-react";
import { toast } from "react-toastify";
import PurchaseButton from "@/components/purchase-button";
import { useSearchParams } from "next/navigation";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { ExclamationTriangleIcon } from "@radix-ui/react-icons";
import { Button } from "@/components/ui/button";
import { AVATAR_BORDERS, getAvatarBorder, getAllBorderKeyframes } from "@/components/avatar-borders";
import AvatarWithBorder from "@/components/avatar-with-border";

interface SettingsNavItem {
  name: string;
  icon: LucideIcon;
  content: ReactNode;
}

function toTitleCase(str: string) {
  return str
    .toLowerCase()
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

const handleOAuthLogin = (provider: string, email: string | null) => {
  const state = encodeURIComponent(
    JSON.stringify({ from: "landing", link_account: email })
  );
  window.location.href = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/auth/oauth/${provider}?state=${state}`;
};

const ProfileSettings = ({
  userData,
}: {
  userData:
    | {
        userId: string;
        userName?: string | null;
        userDisplayName?: string | null;
        userPfp?: string | null;
      }
    | undefined;
}) => {
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [avatar, setAvatar] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState(
    "https://avatar.vercel.sh/leerob"
  );
  const bio__before = useRef<string | undefined>("");

  // New state for paid user and customizations
  const [isPaid, setIsPaid] = useState(false);
  const [enableNameEffect, setEnableNameEffect] = useState(false);
  const [nameColor, setNameColor] = useState("#000000");
  const [glowEnabled, setGlowEnabled] = useState(false);
  const [glowColor, setGlowColor] = useState("#ffffff");
  const [glowAnimation, setGlowAnimation] = useState("none");
  const [avatarBorder, setAvatarBorder] = useState<string | null>(null);

  const initialDataLoaded = useRef(false);

  useEffect(() => {
    if (!userData || initialDataLoaded.current) return;

    // Set initial values only once
    setName(userData.userDisplayName || "");
    setAvatarPreview(userData.userPfp || "https://avatar.vercel.sh/leerob");

    // Fetch additional bio data
    const fetchUserBio = async () => {
      const request = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/user/bio`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ username: userData.userName }),
          credentials: "include",
        }
      );

      if (request.ok) {
        const data = await request.json();
        setBio(data.userInfo.user_bio);
        bio__before.current = data.userInfo.user_bio;
      }
    };

    fetchUserBio();
    initialDataLoaded.current = true;
  }, [userData]);

  const [formChanged, setFormChanged] = useState(false);
  const [errors, setErrors] = useState<{
    name?: string;
    bio?: string;
    avatar?: string;
  }>({});
  const [saveError, setSaveError] = useState("");
  const [disableSave, setDisableSave] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    console.log("New bio: ", bio);
  }, [bio]);

  const handleInputChange = useCallback(
    (field: "name" | "bio", value: string) => {
      setFormChanged(true);
      if (field === "name") {
        setName(value);
      } else if (field === "bio") {
        setBio(value);
      }
      setErrors((prev) => ({ ...prev, [field]: "" }));
    },
    [setName, setBio]
  );

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file
    if (!file.type.startsWith("image/")) {
      setErrors((prev) => ({
        ...prev,
        avatar: "Selected file is not an image.",
      }));
      setDisableSave(true);
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrors((prev) => ({
        ...prev,
        avatar: "Image size must be under 5MB.",
      }));
      setDisableSave(true);
      return;
    }

    setAvatar(file);
    setAvatarPreview(URL.createObjectURL(file));
    setFormChanged(true);
    setDisableSave(false);
    setErrors((prev) => ({ ...prev, avatar: "" }));
  };

  const handleEnableToggle = (checked: boolean) => {
    setEnableNameEffect(checked);
    setFormChanged(true);
  };

  const handleNameColorChange = (color: string) => {
    setNameColor(color);
    setFormChanged(true);
  };

  const handleGlowToggle = (enabled: boolean) => {
    setGlowEnabled(enabled);
    setFormChanged(true);
  };

  const handleGlowColorChange = (color: string) => {
    setGlowColor(color);
    setFormChanged(true);
  };

  const handleGlowAnimationChange = (animation: string) => {
    setGlowAnimation(animation);
    setFormChanged(true);
  };

  const handleAvatarBorderChange = (borderId: string) => {
    setAvatarBorder(borderId === "none" ? null : borderId);
    setFormChanged(true);
  };

  const handleSubmit = async () => {
    const formData = new FormData();
    if (userData) formData.append("userId", userData.userId);

    if (name !== (userData?.userDisplayName || ""))
      formData.append("displayName", name);
    if (bio !== bio__before.current) {
      formData.append("bio", bio);
    }
    if (avatar) formData.append("attachment", avatar);

    // Add paid status and customizations
    formData.append("enableNameEffect", enableNameEffect.toString());
    if (enableNameEffect) {
      formData.append("nameColor", nameColor);
      formData.append("glowEnabled", glowEnabled.toString());
      formData.append("glowColor", glowColor);
      formData.append("glowAnimation", glowAnimation);
    }

    // Add avatar border
    formData.append("avatarBorder", avatarBorder || "none");

    if (
      name === (userData?.userDisplayName || "") &&
      bio === bio__before.current &&
      avatar === null &&
      !formChanged
    ) {
      setFormChanged(false);
      return;
    }

    setDisableSave(true);
    setSaveError("");

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/user/edit`,
        {
          method: "POST",
          body: formData,
          credentials: "include",
        }
      );

      if (!res.ok) {
        const data = await res.json();
        setErrors(data.errors || {});
        const errorMessage = data.message || "Failed to save changes.";
        setSaveError(errorMessage);
        toast.error(errorMessage);
      } else {
        setFormChanged(false);
        setErrors({});
        if (bio !== bio__before.current) {
          bio__before.current = bio;
        }
        const update_access_token = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/auth/refresh`,
          {
            method: "POST",
            credentials: "include",
          }
        );

        if (update_access_token.ok) {
          toast.success("Your changes have been saved!");
        } else {
          const refreshError =
            "Profile saved, but failed to refresh session. Please reload.";
          setSaveError(refreshError);
          toast.warn(refreshError);
        }
      }
    } catch {
      const catchMessage = "Something went wrong. Please try again later.";
      setSaveError(catchMessage);
      toast.error(catchMessage);
    } finally {
      setDisableSave(false);
    }
  };

  // Fetch ownership info
  useEffect(() => {
    if (!userData) return;
    const checkOwnership = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/user/check_cosmetics`,
          {
            credentials: "include",
          }
        );
        const data = await res.json();
        setIsPaid(data.has_colored_name_effect);
        console.log("Ownership data:", isPaid);
        setEnableNameEffect(data.enable_name_effect || false);
        setNameColor(data.name_color || "#000000");
        setGlowEnabled(data.glow_enabled || false);
        setGlowColor(data.glow_color || "#ffffff");
        setGlowAnimation(data.glow_animation || "none");
        setAvatarBorder(data.avatar_border || null);
      } catch (err) {
        console.error("Error checking cosmetics:", err);
        setIsPaid(false);
      }
    };
    checkOwnership();
  }, [userData]);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    console.log("Is paid user:", isPaid);
  }, [isPaid]);

  const getExampleDisplayNameStyle = (): React.CSSProperties => {
    // Example static values
    const baseStyle: React.CSSProperties = { color: "#000000ff" }; // example name color
    const _glowColor = "#1cffe1ff"; // example glow color
    const _glowEnabled = true; // example toggle

    if (_glowEnabled) {
      const _glowIntensity = "0 0 10px";
      const glowAnimation = "pulse-glow 2s ease-in-out infinite"; // example animation
      return {
        ...baseStyle,
        textShadow: `${_glowIntensity} ${_glowColor}, ${_glowIntensity} ${_glowColor}`,
        animation: glowAnimation,
      };
    }

    return baseStyle;
  };

  // Quick presets
  const colorPresets = [
    "#ff0000",
    "#00ff00",
    "#0000ff",
    "#ffff00",
    "#ff00ff",
    "#00ffff",
  ];
  const animationPresets = ["none", "pulse", "bounce"];

  // Preview styles
  const previewStyle = {
    color: nameColor,
    textShadow: glowEnabled ? `0 0 10px ${glowColor}` : "none",
    animation:
      glowAnimation === "pulse"
        ? "pulse-glow 2s ease-in-out infinite"
        : glowAnimation === "bounce"
        ? "animate-bounce"
        : "",
  };

  useEffect(() => {
    console.log("Glow animation changed to:", glowAnimation);
  }, [glowAnimation]);

  return (
    <div className="space-y-8">
      <style jsx>{`
        @keyframes pulse-glow {
          0%,
          100% {
            text-shadow: 0 0 5px ${glowColor}, 0 0 10px ${glowColor},
              0 0 15px ${glowColor};
          }
          50% {
            text-shadow: 0 0 10px ${glowColor}, 0 0 20px ${glowColor},
              0 0 30px ${glowColor};
          }
        }
      `}</style>

      {/* Profile Overview */}
      <div className="border rounded-lg p-6 shadow-lg bg-card">
        <div className="flex items-center space-x-4 mb-6">
          <User className="h-6 w-6 text-primary" />
          <h3 className="text-xl font-semibold">Profile Overview</h3>
        </div>
        <p className="text-sm text-muted-foreground mb-6">
          Control your profile information, both what it says and what other
          people see. User profiles are shown across all Yaply sites.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Avatar Section */}
          <div className="flex flex-col items-center space-y-4">
            <AvatarWithBorder
              src={avatarPreview}
              borderId={avatarBorder}
              size={80}
              alt="User avatar"
            />
            <button
              type="button"
              onClick={() => avatarInputRef.current?.click()}
              className="px-4 py-2 text-sm font-medium border border-input bg-background hover:bg-accent hover:text-accent-foreground rounded-md transition-colors"
            >
              Change Avatar
            </button>
            <input
              type="file"
              accept="image/*"
              ref={avatarInputRef}
              onChange={handleAvatarChange}
              className="hidden"
            />
            {errors.avatar && (
              <p className="text-sm text-red-500">{errors.avatar}</p>
            )}
          </div>

          {/* Name and Bio */}
          <div className="space-y-4">
            <div>
              <label
                htmlFor="name"
                className="block text-sm font-medium text-foreground"
              >
                Display Name
              </label>
              <input
                type="text"
                id="name"
                name="name"
                className="mt-1 block w-full px-3 py-2 border border-input bg-background rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary sm:text-sm transition-colors"
                value={name}
                onChange={(e) => handleInputChange("name", e.target.value)}
              />
              {errors.name && (
                <p className="text-sm text-red-500">{errors.name}</p>
              )}
            </div>
            <div>
              <label
                htmlFor="bio"
                className="block text-sm font-medium text-foreground"
              >
                Bio
              </label>
              <textarea
                id="bio"
                name="bio"
                rows={3}
                className="mt-1 block w-full px-3 py-2 border border-input bg-background rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary sm:text-sm transition-colors"
                value={bio}
                onChange={(e) => handleInputChange("bio", e.target.value)}
              />
              {errors.bio && (
                <p className="text-sm text-red-500">{errors.bio}</p>
              )}
            </div>
          </div>

          {/* Tier Section */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Crown className="h-5 w-5 text-muted-foreground" />
              <label className="text-sm font-medium text-foreground">
                Tier
              </label>
            </div>
            <div className="p-4 border border-input rounded-md bg-muted/30">
              <div className="flex items-center space-x-2 mb-2">
                <span
                  className={`inline-block w-3 h-3 rounded-full ${
                    isPaid ? "bg-green-500" : "bg-gray-500"
                  }`}
                ></span>
                <span className="text-sm font-medium">
                  {isPaid ? "Paid" : "Free"}
                </span>
              </div>
              <p className="text-xs text-muted-foreground mb-3">
                {isPaid
                  ? "Enjoy premium features!"
                  : "Upgrade to unlock more features."}
              </p>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">
                  Benefits of Paid:
                </p>
                <ul className="text-xs text-muted-foreground list-disc list-inside space-y-1">
                  <li>Custom name styling</li>
                  <li>Advanced customization options</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Paid Features */}
      <div className="border rounded-lg p-6 shadow-lg bg-card">
        <div className="flex items-center space-x-4 mb-6">
          <Sparkles className="h-6 w-6 text-primary" />
          <h3 className="text-xl font-semibold">Premium Features</h3>
        </div>
        <p className="text-sm text-muted-foreground mb-6">
          Unlock custom name styling and avatar border decorations with a paid subscription.
        </p>

        {isPaid === false && (
          <div className="flex flex-wrap gap-4">
            {/* Colored Name Effect card */}
            <div className="w-full max-w-sm sm:w-80 bg-background border rounded-lg p-4 space-y-4">
              {/* Preview comment box */}
              <div className="border rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                    {userData?.userPfp ? (
                      <Image
                        src={userData?.userPfp}
                        alt="User Profile"
                        width={40}
                        height={40}
                        className="w-full h-full rounded-full object-cover"
                      />
                    ) : (
                      <span className="text-muted-foreground font-semibold text-sm">
                        ?
                      </span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <span
                      className="font-semibold text-base"
                      style={getExampleDisplayNameStyle()}
                    >
                      {userData?.userDisplayName ||
                        userData?.userName ||
                        "Anonymous"}
                    </span>
                    <p className="text-sm text-muted-foreground mt-1">
                      This is a preview of your colored name cosmetic.
                    </p>
                  </div>
                </div>
              </div>
              <div className="flex flex-col items-start space-y-2">
                <p className="text-lg font-semibold text-card-foreground">
                  Colored Name Effect
                </p>
                <p className="text-sm text-muted-foreground">
                  $1.49 Lifetime Access
                </p>
                <PurchaseButton userId={userData?.userId || ""} price={149} />
              </div>
            </div>

            {/* Avatar Border Decoration card */}
            <div className="w-full max-w-sm sm:w-80 bg-background border rounded-lg p-4 space-y-4">
              {/* Preview */}
              <div className="border rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <AvatarWithBorder
                    src={userData?.userPfp || null}
                    borderId="rainbow"
                    size={40}
                    fallback="?"
                  />
                  <div className="flex-1 min-w-0">
                    <span className="font-semibold text-base">
                      {userData?.userDisplayName ||
                        userData?.userName ||
                        "Anonymous"}
                    </span>
                    <p className="text-sm text-muted-foreground mt-1">
                      This is a preview of avatar border decorations.
                    </p>
                  </div>
                </div>
              </div>
              <div className="flex flex-col items-start space-y-2">
                <p className="text-lg font-semibold text-card-foreground">
                  Avatar Border Decoration
                </p>
                <p className="text-sm text-muted-foreground">
                  $1.49 Lifetime Access
                </p>
                <PurchaseButton userId={userData?.userId || ""} price={149} />
              </div>
            </div>
          </div>
        )}

        {isPaid && (
          <div className="space-y-6">
            {/* Enable Premium Styling */}
            <div className="flex items-center space-x-3 mb-6">
              <input
                type="checkbox"
                id="isPaid"
                checked={enableNameEffect}
                onChange={(e) => handleEnableToggle(e.target.checked)}
                className="h-5 w-5 text-primary focus:ring-primary border-gray-300 rounded"
              />
              <label
                htmlFor="isPaid"
                className="text-sm font-medium text-foreground"
              >
                Enable Premium Styling
              </label>
            </div>

            {/* Name Effect Section */}
            {enableNameEffect && (
              <div className="space-y-6">
                {/* Live Preview */}
                <div className="bg-muted/30 rounded-lg p-4">
                  <div className="flex items-center space-x-2 mb-3">
                    <Eye className="h-5 w-5 text-muted-foreground" />
                    <label className="text-sm font-medium text-foreground">
                      Live Preview
                    </label>
                  </div>
                  <div className="flex items-center space-x-4">
                    <span className="relative flex h-12 w-12 shrink-0 overflow-hidden rounded-full border border-border">
                      <Image
                        className="aspect-square h-full w-full object-cover"
                        alt="Preview avatar"
                        src={avatarPreview}
                        width={48}
                        height={48}
                      />
                    </span>
                    <div>
                      <span
                        style={previewStyle}
                        className={`text-xl font-semibold`}
                      >
                        {name || "Your Name"}
                      </span>
                      <p className="text-sm text-muted-foreground mt-1">
                        {bio || "Your bio here..."}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Name Color */}
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <div className="flex items-center space-x-2 mb-3">
                      <Palette className="h-5 w-5 text-muted-foreground" />
                      <label className="text-sm font-medium text-foreground">
                        Name Color
                      </label>
                    </div>
                    <input
                      type="color"
                      id="nameColor"
                      value={nameColor}
                      onChange={(e) => handleNameColorChange(e.target.value)}
                      className="w-12 h-10 border border-input rounded cursor-pointer"
                    />
                    <div className="flex gap-2 mt-3">
                      {colorPresets.map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => handleNameColorChange(preset)}
                          className="w-8 h-8 rounded border-2 border-border hover:border-primary transition-colors"
                          style={{ backgroundColor: preset }}
                          title={`Select ${preset}`}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Glow Settings */}
                  <div>
                    <div className="flex items-center space-x-2 mb-3">
                      <Sparkles className="h-5 w-5 text-muted-foreground" />
                      <label className="text-sm font-medium text-foreground">
                        Glow Effect
                      </label>
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          id="glowEnabled"
                          checked={glowEnabled}
                          onChange={(e) => handleGlowToggle(e.target.checked)}
                          className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
                        />
                        <label
                          htmlFor="glowEnabled"
                          className="text-sm text-foreground"
                        >
                          Enable Glow
                        </label>
                      </div>

                      {glowEnabled && (
                        <>
                          <div>
                            <label
                              htmlFor="glowColor"
                              className="block text-xs text-muted-foreground mb-1"
                            >
                              Glow Color
                            </label>
                            <input
                              type="color"
                              id="glowColor"
                              value={glowColor}
                              onChange={(e) =>
                                handleGlowColorChange(e.target.value)
                              }
                              className="w-12 h-10 border border-input rounded cursor-pointer"
                            />
                            <div className="flex gap-2 mt-2">
                              {colorPresets.slice(0, 4).map((preset) => (
                                <button
                                  key={preset}
                                  type="button"
                                  onClick={() => handleGlowColorChange(preset)}
                                  className="w-8 h-8 rounded border border-border hover:border-primary transition-colors"
                                  style={{ backgroundColor: preset }}
                                  title={`Select ${preset}`}
                                />
                              ))}
                            </div>
                          </div>

                          <div>
                            <label className="block text-xs text-muted-foreground mb-2">
                              Animation
                            </label>
                            <div className="flex gap-2">
                              {animationPresets.map((anim) => (
                                <button
                                  key={anim}
                                  type="button"
                                  onClick={() =>
                                    handleGlowAnimationChange(anim)
                                  }
                                  className={`px-3 py-1 text-xs font-medium rounded-md border transition-colors ${
                                    glowAnimation === anim
                                      ? "bg-primary text-primary-foreground border-primary"
                                      : "bg-background text-foreground border-input hover:bg-accent"
                                  }`}
                                >
                                  {anim.charAt(0).toUpperCase() + anim.slice(1)}
                                </button>
                              ))}
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Avatar Border Decoration */}
            <div className="border-t pt-6 space-y-6">
              <div>
                <h4 className="text-base font-semibold text-foreground mb-1">Avatar Border Decoration</h4>
                <p className="text-sm text-muted-foreground">
                  Choose a decorative border around your avatar. Visible on all your comments across Yaply sites.
                </p>
              </div>

              {/* Live Preview */}
              <div className="bg-muted/30 rounded-lg p-4">
                <div className="flex items-center space-x-2 mb-3">
                  <Eye className="h-5 w-5 text-muted-foreground" />
                  <label className="text-sm font-medium text-foreground">
                    Preview
                  </label>
                </div>
                <div className="flex items-center space-x-4">
                  <AvatarWithBorder
                    src={avatarPreview}
                    borderId={avatarBorder}
                    size={48}
                  />
                  <div>
                    <span className="text-base font-semibold text-foreground">
                      {name || "Your Name"}
                    </span>
                    <p className="text-sm text-muted-foreground mt-1">
                      This is how your avatar border looks.
                    </p>
                  </div>
                </div>
              </div>

              {/* Border Picker Grid */}
              <div>
                <label className="text-sm font-medium text-foreground mb-3 block">
                  Select a Border
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                  {AVATAR_BORDERS.map((border) => {
                    const isSelected =
                      (avatarBorder === null && border.id === "none") ||
                      avatarBorder === border.id;
                    return (
                      <button
                        key={border.id}
                        type="button"
                        onClick={() => handleAvatarBorderChange(border.id)}
                        className={`flex flex-col items-center p-4 rounded-lg border-2 transition-all hover:bg-accent/50 ${
                          isSelected
                            ? "border-primary bg-primary/5 shadow-md"
                            : "border-input bg-background hover:border-primary/50"
                        }`}
                      >
                        <AvatarWithBorder
                          src={avatarPreview}
                          borderId={border.id}
                          size={48}
                        />
                        <span className="text-sm font-medium mt-3">
                          {border.name}
                        </span>
                        <span className="text-xs text-muted-foreground mt-1 text-center">
                          {border.description}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Save Section */}
      <div className="flex justify-end items-center">
        {formChanged && (
          <p className="text-sm text-muted-foreground mr-6">
            You have unsaved changes.
          </p>
        )}
        {saveError && <p className="text-sm text-red-500 mr-6">{saveError}</p>}
        <button
          type="button"
          onClick={handleSubmit}
          disabled={disableSave || !formChanged}
          className={`px-4 py-2 text-sm font-medium rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-colors ${
            disableSave || !formChanged
              ? "bg-muted text-muted-foreground cursor-not-allowed"
              : "bg-primary text-primary-foreground hover:bg-primary/90"
          }`}
        >
          Save Changes
        </button>
      </div>
    </div>
  );
};

// Memoize ProfileSettings to prevent unnecessary re-renders
const MemoizedProfileSettings = memo(ProfileSettings);

const AccountSettings = ({
  userData,
}: {
  userData?: { userName?: string | null };
}) => {
  // Assuming userData might be passed for username
  const [username] = useState<string | null>(userData?.userName || null);
  const [email, setEmail] = useState<string | null>(null);

  const [oauthProvider, setOauthProvider] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [confirmPassword, setConfirmPassword] = useState<string>("");

  useEffect(() => {
    const fetchUserEmail = async () => {
      const request = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/user/account_page`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
        }
      );

      if (request.ok) {
        const data = await request.json();
        setEmail(data.userInfo.user_email);
        setOauthProvider(data.userInfo.oauth_provider || null);
      }
    };

    fetchUserEmail();
  }, [userData]);

  const [passwordFormChanged, setPasswordFormChanged] = useState(false);
  const [errors, setErrors] = useState<string | null>(null);
  const [disableSave, setDisableSave] = useState(false);

  const handleInputChange = (
    field: "password" | "confirmpassword" | "currentpassword",
    value: string
  ) => {
    setPasswordFormChanged(true);
    if (field === "currentpassword") setCurrentPassword(value);
    if (field === "password") setPassword(value);
    if (field === "confirmpassword") setConfirmPassword(value);
  };

  const handlePasswordSubmit = async () => {
    // verify password

    if (
      !currentPassword ||
      currentPassword.length < 8 ||
      currentPassword.length > 100
    ) {
      setErrors("Invalid current password.");
      return;
    }

    if (password !== confirmPassword) {
      setErrors("Passwords do not match.");
      return;
    }

    const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,100}$/; // At least 8 characters, at least one letter and one number, max 100
    if (!passwordRegex.test(password)) {
      setErrors(
        "Password must be at least 8 characters long, less than 100, and contain at least one letter and one number."
      );
      return;
    }

    setDisableSave(true);
    setErrors(null);

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/user/edit`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            password: password,
            currentPassword: currentPassword,
          }),
          credentials: "include",
        }
      );

      if (!res.ok) {
        const data = await res.json();
        setErrors(data.errors || {});
        const errorMessage = data.message || "Failed to save changes.";
        setErrors(errorMessage);
        toast.error(errorMessage);
      } else {
        setPasswordFormChanged(false);
        setErrors(null);

        const update_access_token = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/auth/refresh`,
          {
            method: "POST",
            credentials: "include",
          }
        );

        if (update_access_token.ok) {
          toast.success("Your changes have been saved!");
        } else {
          const refreshError =
            "Profile saved, but failed to refresh session. Please reload.";
          setErrors(refreshError);
          toast.warn(refreshError);
        }
      }
    } catch {
      const catchMessage = "Something went wrong. Please try again later.";
      setErrors(catchMessage);
      toast.error(catchMessage);
    } finally {
      setDisableSave(false);
    }
  };

  const [showDeleteConfirm1, setShowDeleteConfirm1] = useState(false);
  const [showDeleteConfirm2, setShowDeleteConfirm2] = useState(false);
  const [passwordForDeletion, setPasswordForDeletion] = useState("");
  const [deleteError, setDeleteError] = useState("");

  const handleDeleteInitiate = () => {
    setDeleteError("");
    setShowDeleteConfirm1(true);
  };

  const handleConfirmDelete1 = () => {
    setShowDeleteConfirm1(false);
    setShowDeleteConfirm2(true);
  };

  const handleFinalDelete = async () => {
    setDeleteError("");

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/user/delete`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ password: passwordForDeletion }),
          credentials: "include",
        }
      );

      if (!res.ok) {
        const data = await res.json();
        const errorMessage = data.message || "Failed to delete account.";
        setDeleteError(errorMessage);
      }
    } catch (error: unknown) {
      const deleteErrorMessage =
        error instanceof Error ? error.message : "Could not delete account.";
      setDeleteError(deleteErrorMessage); // For inline error in the modal
    }
  };

  return (
    <div className="space-y-8">
      {/* Account Details Section */}
      <div className="border rounded-lg p-6 shadow-lg bg-card">
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-medium">Account</h3>
            <p className="text-sm text-muted-foreground">
              These are your account details typeshit.
            </p>
          </div>
          <div className="space-y-4">
            {/* Username Field */}
            <div>
              <label
                htmlFor="username"
                className="block text-sm font-medium text-foreground"
              >
                Username
              </label>
              <input
                type="text"
                id="username"
                name="username"
                className="mt-1 block w-full px-3 py-2 border border-input bg-background rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                defaultValue={username || ""} // Replace with actual user data
                disabled
              />
            </div>

            {/* Email Field */}
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-foreground"
              >
                Email
              </label>
              <input
                type="email"
                id="email"
                name="email"
                className="mt-1 block w-full px-3 py-2 border border-input bg-background rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                defaultValue={email || ""} // Replace with actual user data
                disabled
              />
            </div>
          </div>
        </div>
      </div>

      {/* Change Password Section */}
      <div className="border rounded-lg p-6 shadow-lg bg-card">
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-medium">Change Password</h3>{" "}
            {/* Changed heading */}
            <p className="text-sm text-muted-foreground">
              Update your current password.
            </p>
          </div>
          {/* Change Password Fields directly here */}
          <div className="space-y-3">
            <div>
              <input
                type="password"
                id="currentPassword"
                name="currentPassword"
                placeholder="Current Password"
                className="mt-1 block w-full px-3 py-2 border border-input bg-background rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                onChange={(e) =>
                  handleInputChange("currentpassword", e.target.value)
                }
              />
            </div>
            <div>
              <input
                type="password"
                id="newPassword"
                name="newPassword"
                placeholder="New Password"
                className="mt-1 block w-full px-3 py-2 border border-input bg-background rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                onChange={(e) => handleInputChange("password", e.target.value)}
              />
            </div>
            <div>
              <input
                type="password"
                id="confirmNewPassword"
                name="confirmNewPassword"
                placeholder="Confirm New Password"
                className="mt-1 block w-full px-3 py-2 border border-input bg-background rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                onChange={(e) =>
                  handleInputChange("confirmpassword", e.target.value)
                }
              />
            </div>

            {/* Save Button */}
            {passwordFormChanged && (
              <p className="text-sm text-muted-foreground">
                Changes won&apos;t be saved until you press &quot;Save new
                password&quot;.
              </p>
            )}

            {errors && <p className="text-sm text-red-500">{errors}</p>}

            <div className="pt-2">
              <button
                type="button"
                disabled={disableSave || !passwordFormChanged}
                className={`w-full sm:w-auto px-3 py-1.5 font-medium rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
                  disableSave || !passwordFormChanged
                    ? "bg-muted text-muted-foreground cursor-not-allowed"
                    : "bg-primary text-primary-foreground hover:bg-primary/90"
                }`}
                onClick={handlePasswordSubmit}
              >
                Save New Password
              </button>
            </div>
          </div>
          {/* Reset Password Option */}
          {/* 
            <div className="pt-4">
            <button
              type="button"
              className="text-sm font-medium text-primary hover:underline"
            >
              Forgot your password? Reset it here.
            </button>
            </div>
            */}
          <div className="pt-4">
            <span className="text-xs text-muted-foreground">
              Password reset is currently not available.
            </span>
          </div>
        </div>
      </div>

      {/* Connected Accounts Section */}
      <div className="border rounded-lg p-6 shadow-lg bg-card">
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-medium">Connected Accounts</h3>
            <p className="text-sm text-muted-foreground">
              Connect your account to other services for easier login.
            </p>
          </div>
          {oauthProvider ? (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                You are currently connected with {toTitleCase(oauthProvider)}.
              </p>
            </div>
          ) : (
            <div className="flex flex-wrap gap-3">
              {" "}
              {/* Use flex-wrap for responsive layout */}
              <button
                type="button"
                className="flex-grow sm:flex-grow-0 flex items-center justify-center gap-2 px-4 py-2 border border-input bg-background hover:bg-accent hover:text-accent-foreground rounded-md text-sm font-medium"
                onClick={() => handleOAuthLogin("google", email)}
              >
                {/* Placeholder for Google Icon */}
                <svg
                  className="h-5 w-5"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                  <path d="M1 1h22v22H1z" fill="none" />
                </svg>
                Connect with Google
              </button>
              <button
                type="button"
                className="flex-grow sm:flex-grow-0 flex items-center justify-center gap-2 px-4 py-2 border border-input bg-background hover:bg-accent hover:text-accent-foreground rounded-md text-sm font-medium"
                onClick={() => handleOAuthLogin("facebook", email)}
              >
                {/* Placeholder for Facebook Icon */}
                <svg
                  className="h-5 w-5"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z"
                    clipRule="evenodd"
                  />
                </svg>
                Connect with Facebook
              </button>
              <button
                type="button"
                className="flex-grow sm:flex-grow-0 flex items-center justify-center gap-2 px-4 py-2 border border-input bg-background hover:bg-accent hover:text-accent-foreground rounded-md text-sm font-medium"
                onClick={() => handleOAuthLogin("discord", email)}
              >
                {/* Placeholder for Discord Icon */}
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  fill="currentColor"
                  className="bi bi-discord"
                  viewBox="0 0 16 16"
                >
                  <title>Discord</title>
                  <path d="M13.545 2.907a13.2 13.2 0 0 0-3.257-1.011.05.05 0 0 0-.052.025c-.141.25-.297.577-.406.833a12.2 12.2 0 0 0-3.658 0 8 8 0 0 0-.412-.833.05.05 0 0 0-.052-.025c-1.125.194-2.22.534-3.257 1.011a.04.04 0 0 0-.021.018C.356 6.024-.213 9.047.066 12.032q.003.022.021.037a13.3 13.3 0 0 0 3.995 2.02.05.05 0 0 0 .056-.019q.463-.63.818-1.329a.05.05 0 0 0-.01-.059l-.018-.011a9 9 0 0 1-1.248-.595.05.05 0 0 1-.02-.066l.015-.019q.127-.095.248-.195a.05.05 0 0 1 .051-.007c2.619 1.196 5.454 1.196 8.041 0a.05.05 0 0 1 .053.007q.121.1.248.195a.05.05 0 0 1-.004.085 8 8 0 0 1-1.249.594.05.05 0 0 0-.03.03.05.05 0 0 0 .003.041c.24.465.515.909.817 1.329a.05.05 0 0 0 .056.019 13.2 13.2 0 0 0 4.001-2.02.05.05 0 0 0 .021-.037c.334-3.451-.559-6.449-2.366-9.106a.03.03 0 0 0-.02-.019m-8.198 7.307c-.789 0-1.438-.724-1.438-1.612s.637-1.613 1.438-1.613c.807 0 1.45.73 1.438 1.613 0 .888-.637 1.612-1.438 1.612m5.316 0c-.788 0-1.438-.724-1.438-1.612s.637-1.613 1.438-1.613c.807 0 1.451.73 1.438 1.613 0 .888-.631 1.612-1.438 1.612" />
                </svg>
                Connect with Discord
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Delete Account Section */}
      <div className="border border-destructive/50 rounded-lg p-6 shadow-lg bg-card">
        <div className="space-y-6">
          <div>
            <h3 className="text-2xl font-bold text-destructive mb-2">
              Delete your account
            </h3>
            <p className="text-sm text-muted-foreground mb-2">
              <span className="font-semibold text-foreground">
                Permanently deleting your account means you will lose access to
                all <span className="font-bold">0 websites</span> that you
                manage. This action is NOT REVERSIBLE.
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={handleDeleteInitiate}
            className="px-4 py-2 bg-destructive text-destructive-foreground font-medium rounded-md hover:bg-destructive/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            Delete Your Account
          </button>
        </div>
      </div>

      {/* First Deletion Confirmation Dialog */}
      {showDeleteConfirm1 && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-card p-6 rounded-lg shadow-xl max-w-sm w-full">
            <h4 className="text-lg font-semibold text-foreground mb-2">
              Are you sure?
            </h4>
            <p className="text-sm text-muted-foreground mb-2">
              <span className="font-semibold text-foreground">
                Permanently deleting your account means you will lose access to
                all <span className="font-bold">0 websites</span> that you
                manage.
              </span>
            </p>
            <p className="text-sm text-muted-foreground mb-2">
              All your comments will be deleted.
            </p>
            <p className="text-sm text-destructive font-semibold mb-2 uppercase">
              THIS ACTION IS NOT REVERSIBLE. WE WILL NOT BE ABLE TO RETRIEVE
              BACK ACCESS TO YOUR WEBSITES.
            </p>
            <p className="text-sm text-muted-foreground">
              You may add your websites again on a new account, if you prefer
              to, but your comments will be reset.
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowDeleteConfirm1(false)}
                className="px-4 py-2 text-sm font-medium border border-input bg-background hover:bg-accent hover:text-accent-foreground rounded-md"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete1}
                className="px-4 py-2 text-sm font-medium bg-destructive text-destructive-foreground hover:bg-destructive/90 rounded-md"
              >
                Yes, delete my account
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Second Deletion Confirmation Dialog (Username Input) */}
      {showDeleteConfirm2 && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-card p-6 rounded-lg shadow-xl max-w-sm w-full">
            <h4 className="text-lg font-semibold text-foreground mb-2">
              Confirm Deletion
            </h4>
            <p className="text-sm text-muted-foreground mb-1">
              To confirm, please type your password:
            </p>
            <p className="text-sm text-red-400 text-muted-foreground mb-4">
              This is an irreversible action.
            </p>
            <input
              type="password"
              value={passwordForDeletion}
              onChange={(e) => {
                setPasswordForDeletion(e.target.value);
                if (deleteError) setDeleteError(""); // Clear error when user types
              }}
              placeholder="Type your password here"
              className="mt-1 block w-full px-3 py-2 border border-input bg-background rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary sm:text-sm mb-3"
            />
            {deleteError && (
              <p className="text-sm text-red-500 mb-3">{deleteError}</p>
            )}
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setShowDeleteConfirm2(false);
                  setPasswordForDeletion("");
                  setDeleteError("");
                }}
                className="px-4 py-2 text-sm font-medium border border-input bg-background hover:bg-accent hover:text-accent-foreground rounded-md"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleFinalDelete}
                disabled={
                  passwordForDeletion.length < 8 ||
                  passwordForDeletion.length > 100
                }
                className={`px-4 py-2 text-sm font-medium rounded-md ${
                  passwordForDeletion.length >= 8 &&
                  passwordForDeletion.length <= 100
                    ? "bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    : "bg-muted text-muted-foreground cursor-not-allowed"
                }`}
              >
                Confirm Deletion
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const BlockingSettings = () => {
  return (
    <div className="border rounded-lg p-6 shadow-lg bg-card">
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-medium">Blocking</h3>
          <p className="text-sm text-muted-foreground">
            When you block someone, that person can no longer follow or message
            you, and you won&apos;t see their notifications.
          </p>
        </div>
        <div>
          <p className="text-sm text-foreground">
            You aren&apos;t blocking anyone right now.
          </p>
          {/* Future: Add a way to search for users to block or see a list of blocked users */}
        </div>
      </div>
    </div>
  );
};

function SettingsPageContent() {
  const searchParams = useSearchParams();
  const [userData, setUserData] = useState<
    | {
        userId: string;
        userName?: string | null;
        userDisplayName?: string | null;
        userPfp?: string | null;
        has_verified: boolean;
        left_comments_before_verification: number;
        verification_limit_expires_on: string;
      }
    | null
    | undefined
  >(undefined);

  const [loadingUser, setLoadingUser] = useState(true);
  const [activeSetting, setActiveSetting] = useState<string>("Profile");
  const tab = searchParams.get("tab");

  useEffect(() => {
    if (!tab) return;
    if (tab.toLowerCase() === "edit") setActiveSetting("Profile");
    else if (tab.toLowerCase() === "manage") setActiveSetting("Account");
    window.history.replaceState({}, document.title, window.location.pathname);
  }, [tab]);

  useEffect(() => {
    if (!loadingUser && userData === null) {
      const timeout = setTimeout(() => {
        window.location.href = "/login";
      }, 500);
      return () => clearTimeout(timeout);
    }
  }, [loadingUser, userData]);

  // ✅ helper to compute time until deletion
  const formatTimeLeft = (unixString: string) => {
    const expires = new Date(parseInt(unixString) * 1000);
    const now = new Date();
    const diffMs = expires.getTime() - now.getTime();

    if (diffMs <= 0) return "less than 1 hour";

    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHours / 24);
    const remainingHours = diffHours % 24;

    if (diffDays > 0) return `${diffDays} day(s) and ${remainingHours} hour(s)`;
    return `${diffHours} hour(s)`;
  };

  // ✅ resend email request
  const handleResendEmail = async () => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/auth/resend_verification_email`,
        {
          method: "POST",
          credentials: "include",
        }
      );

      if (response.ok) {
        toast.success("Verification email sent successfully!");
      } else {
        toast.error("You can only request a new email every 30 minutes.");
      }
    } catch (err) {
      toast.error("Something went wrong while sending the email.");
    }
  };

  const settingsNavItems = [
    {
      name: "Profile",
      icon: User,
      content: <MemoizedProfileSettings userData={userData ?? undefined} />,
    },
    {
      name: "Account",
      icon: LockKeyhole,
      content: <AccountSettings userData={userData ?? undefined} />,
    },
    { name: "Blocking", icon: Shield, content: <BlockingSettings /> },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      <Suspense fallback={<div>Loading...</div>}>
        <Header
          setUserDataOutside={(data) => {
            setUserData((prev) => {
              if (JSON.stringify(prev) === JSON.stringify(data)) return prev;
              return data;
            });
            setLoadingUser(false);
          }}
        />
      </Suspense>

      {loadingUser || userData === undefined ? (
        <div className="flex items-center justify-center flex-1">
          <p>Loading your settings...</p>
        </div>
      ) : userData === null ? (
        <div className="flex items-center justify-center flex-1">
          <p>Redirecting to login...</p>
        </div>
      ) : (
        <main className="flex-1 py-10 md:py-16">
          <div className="container px-4 md:px-6">
            {/* ✅ EMAIL VERIFICATION ALERT BOX (only appears if NOT verified) */}
            {!userData.has_verified && (
              <Alert
                variant="destructive"
                className="mb-8 p-4 sm:p-6 rounded-lg border border-destructive/50 bg-destructive/5"
              >
                <div className="flex flex-col sm:flex-row sm:items-start sm:gap-4">
                  <div className="flex-shrink-0">
                    <div className="flex items-center justify-center h-10 w-10 rounded-full bg-destructive/10 text-destructive">
                      <ExclamationTriangleIcon className="h-5 w-5" />
                    </div>
                  </div>

                  <div className="flex-1 min-w-0">
                    <AlertTitle className="text-sm sm:text-base font-semibold leading-6">
                      Email verification required
                    </AlertTitle>

                    <AlertDescription className="mt-1 text-sm text-muted-foreground space-y-2">
                      <p>
                        Your account will be permanently deleted in{' '}
                        <span className="font-semibold">
                          {formatTimeLeft(userData.verification_limit_expires_on)}
                        </span>{' '}
                        if you do not verify your email.
                      </p>
                      <p>
                        You can post{' '}
                        <span className="font-semibold">
                          {userData.left_comments_before_verification}
                        </span>{' '}
                        more comment(s) before verification becomes required.
                      </p>
                    </AlertDescription>
                  </div>

                  <div className="mt-3 sm:mt-0 sm:ml-4 flex-shrink-0 w-full sm:w-auto">
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full sm:w-auto"
                      onClick={handleResendEmail}
                    >
                      Resend verification email
                    </Button>
                  </div>
                </div>
              </Alert>
            )}

            {/* 🔥 The rest of your settings page stays EXACTLY THE SAME */}
            <div className="flex flex-col items-center text-center space-y-4 mb-10 md:mb-12">
              <h1 className="text-2xl sm:text-3xl md:text-5xl font-bold tracking-tighter">
                Settings
              </h1>
              <p className="text-base md:text-lg lg:text-xl text-muted-foreground max-w-2xl mx-auto">
                Manage your account settings and preferences.
              </p>
            </div>

            <div className="flex flex-col md:flex-row gap-8 lg:gap-12">
              <aside className="md:w-1/4 lg:w-1/5">
                <nav className="bg-card p-4 rounded-lg shadow-lg border border-border flex flex-col space-y-2">
                  {settingsNavItems.map((item) => {
                    const isActive = activeSetting === item.name;
                    return (
                      <button
                        key={item.name}
                        type="button"
                        className={`w-full flex items-center justify-start px-3 py-2 rounded-md text-sm font-medium
                          transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2
                          ${
                            isActive
                              ? "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                              : "hover:bg-accent hover:text-accent-foreground"
                          }`}
                        onClick={() => setActiveSetting(item.name)}
                      >
                        <item.icon className="mr-2 h-4 w-4" />
                        <span>{item.name}</span>
                      </button>
                    );
                  })}
                </nav>
              </aside>

              <div className="flex-1 md:w-3/4 lg:w-4/5">
                {
                  settingsNavItems.find((item) => item.name === activeSetting)
                    ?.content
                }
              </div>
            </div>
          </div>
        </main>
      )}
    </div>
  );
}

export default function SettingsPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <SettingsPageContent />
    </Suspense>
  );
}
