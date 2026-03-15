"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { MessageSquare, ThumbsUp, Heart } from "lucide-react"
import { motion } from "framer-motion"
import { useTheme } from "next-themes"

type CommentIcon = "message" | "thumbs" | "heart"

interface Comment {
  id: number
  icon: CommentIcon
  x: number
  scale: number
  rotation: number
  opacity: number
  duration: number
  delay: number
  drift: number
}

function hasEnoughHorizontalSpacing(existing: Comment[], candidateX: number, minGap: number) {
  return existing.every((comment) => Math.abs(comment.x - candidateX) >= minGap)
}

function generateComments(): Comment[] {
  const icons: CommentIcon[] = ["message", "thumbs", "heart"]
  const newComments: Comment[] = []
  const totalComments = 15
  const minGap = 8

  for (let i = 0; i < totalComments; i++) {
    const baseX = ((i + 0.5) / totalComments) * 100
    let x = Math.max(4, Math.min(96, baseX + (Math.random() * 10 - 5)))
    let attempts = 0

    while (!hasEnoughHorizontalSpacing(newComments, x, minGap) && attempts < 12) {
      x = Math.max(4, Math.min(96, baseX + (Math.random() * 16 - 8)))
      attempts += 1
    }

    newComments.push({
      id: i,
      icon: icons[Math.floor(Math.random() * icons.length)],
      x,
      scale: Math.random() * 0.45 + 0.55,
      rotation: Math.random() * 30 - 15,
      opacity: Math.random() * 0.35 + 0.18,
      duration: Math.random() * 16 + 18,
      delay: i * 0.85 + Math.random() * 1.5,
      drift: Math.random() * 56 - 28,
    })
  }

  return newComments
}

function getIcon(icon: CommentIcon, isDark: boolean): React.ReactNode {
  switch (icon) {
    case "message":
      return <MessageSquare size={24} className={isDark ? "text-purple-300" : "text-purple-500"} />
    case "thumbs":
      return <ThumbsUp size={24} className={isDark ? "text-blue-300" : "text-blue-500"} />
    case "heart":
      return <Heart size={24} className={isDark ? "text-pink-300" : "text-pink-500"} />
  }
}

export function FloatingComments() {
  const [comments, setComments] = useState<Comment[]>([])
  const [mounted, setMounted] = useState(false)
  const { resolvedTheme } = useTheme()
  const isDark = resolvedTheme === "dark"

  useEffect(() => {
    setMounted(true)
    setComments(generateComments())
  }, [])

  if (!mounted) {
    return <div className="absolute inset-0 overflow-hidden pointer-events-none z-0" aria-hidden="true" />
  }

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      {comments.map((comment) => (
        <motion.div
          key={comment.id}
          className="absolute"
          initial={{
            x: 0,
            y: "110%",
            scale: comment.scale,
            rotate: comment.rotation,
            opacity: 0,
          }}
          animate={{
            x: [0, comment.drift],
            y: ["110%", "-15%"],
            opacity: [0, comment.opacity, comment.opacity, 0],
          }}
          transition={{
            duration: comment.duration,
            delay: comment.delay,
            repeat: Number.POSITIVE_INFINITY,
            times: [0, 0.12, 0.82, 1],
            ease: "linear",
          }}
          style={{ left: `${comment.x}%` }}
        >
          <div className={`rounded-full p-2 ${isDark ? "bg-gray-800/40" : "bg-white/40"} backdrop-blur-sm`}>
            {getIcon(comment.icon, isDark)}
          </div>
        </motion.div>
      ))}
    </div>
  )
}
