function ThemePreview({
    theme,
    selected,
    onSelect,
}: {
    theme: "white" | "dark";
    selected: boolean;
    onSelect: () => void;
}) {
    // Color tokens for preview
    const isDark = theme === "dark";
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
    className={`rounded-md p-4 flex flex-col gap-2 min-w-[180px]`}
    style={{
    background: isDark
        ? "hsl(222.2,84%,4.9%)"
        : "hsl(0,0%,100%)",
    color: isDark
        ? "hsl(210,40%,98%)"
        : "hsl(222.2,84%,4.9%)",
    minHeight: 120,
    }}
        >
    <div className="flex items-center gap-2 mb-2">
    <span
        className={`inline-block w-4 h-4 rounded-full border`}
        style={{
        background: isDark
    ? "hsl(222.2,84%,4.9%)"
    : "hsl(0,0%,100%)",
        borderColor: isDark
    ? "hsl(217.2,32.6%,17.5%)"
    : "hsl(214.3,31.8%,91.4%)",
        }}
    />
    <span className="font-semibold text-sm">
        {theme === "dark" ? "Dark" : "Light"}
    </span>
    {selected && (
        <span className="ml-2 px-2 py-0.5 rounded bg-primary text-primary-foreground text-xs font-medium">
        Selected
        </span>
    )}
    </div>
    {/* Skeleton comment preview */}
    <div
    className="rounded-md mb-1"
    style={{
        background: isDark
        ? "hsl(217.2,32.6%,17.5%)"
        : "hsl(210,40%,96.1%)",
        height: 18,
        width: "70%",
    }}
    />
    <div
    className="rounded-md"
    style={{
        background: isDark
        ? "hsl(217.2,32.6%,17.5%)"
        : "hsl(210,40%,96.1%)",
        height: 12,
        width: "50%",
    }}
    />
    <div className="flex gap-2 mt-3">
    <span
        className="rounded px-2 py-0.5 text-xs font-medium"
        style={{
        background: isDark
    ? "hsl(262,83%,58%)"
    : "hsl(262,83%,58%)",
        color: isDark
    ? "hsl(210,40%,98%)"
    : "hsl(210,40%,98%)",
        }}
    >
        Primary
    </span>
    <span
        className="rounded px-2 py-0.5 text-xs font-medium"
        style={{
        background: isDark
    ? "hsl(217.2,32.6%,17.5%)"
    : "hsl(210,40%,96.1%)",
        color: isDark
    ? "hsl(215,20.2%,65.1%)"
    : "hsl(215.4,16.3%,46.9%)",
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