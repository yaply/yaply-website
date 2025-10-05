import React from "react";

// Define the "Coastal Sunrise" color palette for easy access
const coastalSunrisePalette = {
  light: {
    name: "Light",
    card: "hsl(0, 0%, 100%)",         // --card
    background: "hsl(35, 60%, 97%)",  // --background
    foreground: "hsl(25, 20%, 25%)",  // --foreground
    primary: "hsl(195, 65%, 55%)",    // --primary
    primaryForeground: "hsl(210, 40%, 98%)", // --primary-foreground
    muted: "hsl(35, 50%, 94%)",       // --muted
    mutedForeground: "hsl(25, 15%, 55%)", // --muted-foreground
    border: "hsl(35, 40%, 90%)",      // --border
  },
  dark: {
    name: "Dark",
    card: "hsl(210, 25%, 14%)",       // --card
    background: "hsl(210, 25%, 12%)", // --background
    foreground: "hsl(210, 20%, 92%)", // --foreground
    primary: "hsl(195, 70%, 70%)",    // --primary
    primaryForeground: "hsl(195, 30%, 10%)", // --primary-foreground
    muted: "hsl(210, 20%, 22%)",       // --muted
    mutedForeground: "hsl(210, 15%, 65%)", // --muted-foreground
    border: "hsl(210, 20%, 22%)",      // --border
  },
};

function ThemePreview({
  theme,
  selected,
  onSelect,
}: {
  theme: "light" | "dark";
  selected: boolean;
  onSelect: () => void;
}) {
  // Select the appropriate color set based on the theme prop
  const colors = coastalSunrisePalette[theme];

  return (
    <button
      type="button"
      onClick={onSelect}
      className={`flex-1 rounded-lg border-2 transition-all duration-150 p-0.5 ${
        selected
          ? "border-primary shadow-lg ring-2 ring-primary"
          : "border-border hover:border-primary/60"
      }`}
      aria-pressed={selected}
      tabIndex={0}
    >
      <div
        className="rounded-md p-4 flex flex-col gap-2 min-w-[180px]"
        style={{
          // Use the card color for the preview background
          background: colors.card,
          color: colors.foreground,
          minHeight: 120,
        }}
      >
        <div className="flex items-center gap-2 mb-2">
          {/* A circle to represent the main page background */}
          <span
            className="inline-block w-4 h-4 rounded-full border"
            style={{
              background: colors.background,
              borderColor: colors.border,
            }}
          />
          <span className="font-semibold text-sm">
            {colors.name}
          </span>
          {selected && (
            <span className="ml-2 px-2 py-0.5 rounded bg-primary text-primary-foreground text-xs font-medium">
              Selected
            </span>
          )}
        </div>

        {/* Skeleton comment preview using muted colors */}
        <div
          className="rounded-md mb-1"
          style={{
            background: colors.muted,
            height: 18,
            width: "70%",
          }}
        />
        <div
          className="rounded-md"
          style={{
            background: colors.muted,
            height: 12,
            width: "50%",
          }}
        />

        {/* Color sample badges */}
        <div className="flex gap-2 mt-3">
          <span
            className="rounded px-2 py-0.5 text-xs font-medium"
            style={{
              background: colors.primary,
              color: colors.primaryForeground,
            }}
          >
            Primary
          </span>
          <span
            className="rounded px-2 py-0.5 text-xs font-medium"
            style={{
              background: colors.muted,
              color: colors.mutedForeground,
            }}
          >
            Muted
          </span>
        </div>
      </div>
    </button>
  );
}

export default ThemePreview;