"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"

interface TypingAnimationProps {
  texts: string[]
  className?: string
}

export function TypingAnimation({ texts, className }: TypingAnimationProps) {
  const [currentTextIndex, setCurrentTextIndex] = useState(0)
  const [displayText, setDisplayText] = useState("")
  const [isDeleting, setIsDeleting] = useState(false)

  useEffect(() => {
    const currentText = texts[currentTextIndex]

    const timeout = setTimeout(
      () => {
        if (!isDeleting) {
          // Typing
          setDisplayText(currentText.substring(0, displayText.length + 1))

          // If we've typed the full text, start deleting after a pause
          if (displayText === currentText) {
            setTimeout(() => setIsDeleting(true), 2000)
          }
        } else {
          // Deleting
          setDisplayText(currentText.substring(0, displayText.length - 1))

          // If we've deleted everything, move to next text
          if (displayText === "") {
            setIsDeleting(false)
            setCurrentTextIndex((currentTextIndex + 1) % texts.length)
          }
        }
      },
      isDeleting ? 50 : 100,
    ) // Delete faster than type

    return () => clearTimeout(timeout)
  }, [displayText, currentTextIndex, isDeleting, texts])

  return (
    <span className={`inline-flex items-center min-h-14 ${className}`}>
      <span>{displayText || '\u200B'}</span>
      <motion.span
        animate={{ opacity: [1, 0] }}
        transition={{ repeat: Number.POSITIVE_INFINITY, duration: 0.8 }}
        className="ml-1 inline-block w-2 h-5 bg-primary"
      />
    </span>
  )
}
