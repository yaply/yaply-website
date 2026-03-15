"use client"

import type React from "react"

import { useTheme } from "next-themes"
import { useEffect, useId, useState } from "react"

interface YaplyProps extends React.SVGProps<SVGSVGElement> {
  className?: string
  interactive?: boolean
}

type LetterId = "y-start" | "a" | "p" | "l" | "y-end"

const adjustedViewBox = "330 -20 1280 450"

const letterPaths: Record<LetterId, string> = {
  "y-start":
    "M453.61,1779.6l-93.2-228.07h61.4l62.5,158.99,60.31-158.99h61.4l-140.35,342.11h-59.21l47.15-114.04Z",
  a:
    "M618.1,1665.56c0-92.05,111.61-160.48,202.69-91.21,27.54,20.95,42.93,54.22,42.93,88.82v116.42h-60.31v-19.74c-14.25,15.35-39.47,25.22-67.98,25.22-69.08,0-117.33-48.25-117.33-119.52ZM795.6,1633.58c-4.69-11.24-13.84-20.17-25.17-24.63-57.88-22.79-106.48,23.74-86.27,83.76,5.01,14.88,16.92,26.56,31.89,31.31,60.63,19.23,103.38-33.38,79.55-90.44Z",
  p:
    "M922.95,1665.56c0-92.06,111.62-160.49,202.72-91.19,13.89,10.57,25.09,24.49,32.04,40.51,37.52,86.43-27.87,170.2-108.66,170.2-23.02,0-44.96-5.48-64.69-19.74v128.29h-61.4v-228.07ZM1100.46,1633.57c-4.69-11.23-13.83-20.15-25.15-24.61-57.89-22.8-106.5,23.74-86.28,83.77,5.01,14.87,16.91,26.54,31.87,31.29,60.64,19.24,103.4-33.38,79.56-90.44Z",
  l: "M1230,1437.29h61.4v342.31h-61.4v-342.31Z",
  "y-end":
    "M1426.28,1779.6l-93.2-228.07s0,0,0,0h61.4s0,0,0,0l62.5,158.99s0,0,0,0l60.31-158.99s0,0,0,0h61.4s0,0,0,0l-140.35,342.11s0,0,0,0h-59.21s0,0,0,0l47.15-114.03s0,0,0,0Z",
}

const transformStyle: React.CSSProperties = {
  transformBox: "fill-box",
  transformOrigin: "center",
  transition: "transform 220ms ease, opacity 220ms ease, filter 220ms ease",
}

export function Yaply({ className, interactive = false, ...props }: YaplyProps) {
  const { resolvedTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const [hoveredLetter, setHoveredLetter] = useState<LetterId | null>(null)
  const [pointer, setPointer] = useState({ x: 50, y: 50 })
  const gradientScopeId = useId().replace(/:/g, "")

  useEffect(() => {
    setMounted(true)
  }, [])

  const isDark = mounted && resolvedTheme === "dark"
  const baseFill = isDark ? "#ffffff" : "#191825"
  const yHoverFill = isDark ? "#ffb172" : "#db6a2a"
  const lHoverFill = isDark ? "#7ad7ff" : "#2f72ff"
  const glowColor = isDark ? "rgba(255, 164, 99, 0.42)" : "rgba(255, 117, 54, 0.24)"

  const gradientIds = {
    a: `${gradientScopeId}-a-gradient`,
    p: `${gradientScopeId}-p-gradient`,
    y: `${gradientScopeId}-y-gradient`,
  }

  const handleMouseMove = (event: React.MouseEvent<SVGSVGElement>) => {
    if (!interactive) return

    const rect = event.currentTarget.getBoundingClientRect()
    const x = ((event.clientX - rect.left) / rect.width) * 100
    const y = ((event.clientY - rect.top) / rect.height) * 100

    setPointer({
      x: Math.max(0, Math.min(100, x)),
      y: Math.max(0, Math.min(100, y)),
    })
  }

  const getFill = (letterId: LetterId) => {
    if (!interactive || hoveredLetter !== letterId) {
      return baseFill
    }

    switch (letterId) {
      case "y-start":
        return yHoverFill
      case "a":
        return `url(#${gradientIds.a})`
      case "p":
        return `url(#${gradientIds.p})`
      case "l":
        return lHoverFill
      case "y-end":
        return `url(#${gradientIds.y})`
    }
  }

  const getOpacity = (letterId: LetterId) => {
    if (!interactive || hoveredLetter === null) {
      return 1
    }

    return hoveredLetter === letterId ? 1 : 0.76
  }

  const getScale = (letterId: LetterId) => {
    if (!interactive || hoveredLetter !== letterId) {
      return "scale(1)"
    }

    return "scale(1.03)"
  }

  const renderLetter = (letterId: LetterId) => (
    <g
      key={letterId}
      onMouseEnter={() => interactive && setHoveredLetter(letterId)}
      style={{
        ...transformStyle,
        cursor: interactive ? "pointer" : "default",
        opacity: getOpacity(letterId),
        transform: getScale(letterId),
        filter: interactive && hoveredLetter === letterId ? `drop-shadow(0 12px 24px ${glowColor})` : "none",
      }}
    >
      <path
        d={letterPaths[letterId]}
        transform="translate(0, -1450)"
        fill={getFill(letterId)}
        style={{ transition: "fill 220ms ease" }}
      />
    </g>
  )

  return (
    <svg
      viewBox={adjustedViewBox}
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ overflow: "visible" }}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => interactive && setHoveredLetter(null)}
      {...props}
    >
      <defs>
        <linearGradient id={gradientIds.a} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={isDark ? "#ffd56b" : "#ff9f43"} />
          <stop offset="50%" stopColor={isDark ? "#ff8b7a" : "#ff6b57"} />
          <stop offset="100%" stopColor={isDark ? "#ff63a9" : "#d84ba5"} />
        </linearGradient>

        <radialGradient id={gradientIds.p} cx={`${pointer.x}%`} cy={`${pointer.y}%`} r="70%">
          <stop offset="0%" stopColor={isDark ? "#fff4a9" : "#ffd17c"} />
          <stop offset="45%" stopColor={isDark ? "#ff9b68" : "#ff8451"} />
          <stop offset="100%" stopColor={isDark ? "#db5b8d" : "#b84f78"} />
        </radialGradient>

        <linearGradient id={gradientIds.y} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={isDark ? "#ffb56b" : "#e07a1d"} />
          <stop offset="100%" stopColor={isDark ? "#8d7dff" : "#6a5cff"} />
        </linearGradient>
      </defs>

      {renderLetter("y-start")}
      {renderLetter("a")}
      {renderLetter("p")}
      {renderLetter("l")}
      {renderLetter("y-end")}
    </svg>
  )
}
