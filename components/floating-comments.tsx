"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { MessageSquare, ThumbsUp, Heart } from "lucide-react"
import { motion } from "framer-motion"
import { useTheme } from "next-themes"

interface Comment {
  id: number
  icon: React.ReactNode
  x: number
  y: number
  scale: number
  rotation: number
  opacity: number
  duration: number
  delay: number
}

export function FloatingComments() {
  const [comments, setComments] = useState<Comment[]>([])
  const { resolvedTheme } = useTheme()
  const isDark = resolvedTheme === "dark"

  useEffect(() => {
    const generateComments = () => {
      const newComments: Comment[] = []
      const icons = [
        <MessageSquare key="message" size={24} className={isDark ? "text-purple-300" : "text-purple-500"} />,
        <ThumbsUp key="thumbs" size={24} className={isDark ? "text-blue-300" : "text-blue-500"} />,
        <Heart key="heart" size={24} className={isDark ? "text-pink-300" : "text-pink-500"} />,
      ]

      for (let i = 0; i < 15; i++) {
        newComments.push({
          id: i,
          icon: icons[Math.floor(Math.random() * icons.length)],
          x: Math.random() * 100,
          y: Math.random() * 100,
          scale: Math.random() * 0.5 + 0.5,
          rotation: Math.random() * 30 - 15,
          opacity: Math.random() * 0.4 + 0.1,
          duration: Math.random() * 20 + 15,
          delay: Math.random() * 5,
        })
      }

      setComments(newComments)
    }

    generateComments()

    // Regenerate comments every 30 seconds
    const interval = setInterval(generateComments, 30000)

    return () => clearInterval(interval)
  }, [isDark])

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      {comments.map((comment) => (
        <motion.div
          key={comment.id}
          className="absolute"
          initial={{
            x: `${comment.x}%`,
            y: "100%",
            scale: comment.scale,
            rotate: comment.rotation,
            opacity: 0,
          }}
          animate={{
            y: "0%",
            opacity: comment.opacity,
          }}
          transition={{
            duration: comment.duration,
            delay: comment.delay,
            repeat: Number.POSITIVE_INFINITY,
            ease: "linear",
          }}
          style={{ left: `${comment.x}%` }}
        >
          <div className={`rounded-full p-2 ${isDark ? "bg-gray-800/40" : "bg-white/40"} backdrop-blur-sm`}>
            {comment.icon}
          </div>
        </motion.div>
      ))}
    </div>
  )
}
