"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { ThumbsUp, ThumbsDown } from "lucide-react"

interface ArticleRatingProps {
  articleId: string
  className?: string
}

interface RatingData {
  upvotes: number
  downvotes: number
  userVote: "up" | "down" | null
}

export function ArticleRating({ articleId, className }: ArticleRatingProps) {
  const [rating, setRating] = useState<RatingData>({
    upvotes: 0,
    downvotes: 0,
    userVote: null,
  })
  const [isLoading, setIsLoading] = useState(false)

  // Load initial rating data and user's previous vote
  useEffect(() => {
    const loadRatingData = async () => {
      try {
        // Simulate API call to get current ratings
        const response = await fetch(`/api/articles/${articleId}/rating`)
        if (response.ok) {
          const data = await response.json()
          setRating((prev) => ({
            ...prev,
            upvotes: data.upvotes || 0,
            downvotes: data.downvotes || 0,
          }))
        }
      } catch (error) {
        // Fallback to mock data if API fails
        setRating((prev) => ({
          ...prev,
          upvotes: Math.floor(Math.random() * 50) + 10,
          downvotes: Math.floor(Math.random() * 10) + 2,
        }))
      }

      // Load user's previous vote from localStorage
      const userVote = localStorage.getItem(`article-vote-${articleId}`)
      if (userVote === "up" || userVote === "down") {
        setRating((prev) => ({ ...prev, userVote: userVote as "up" | "down" }))
      }
    }

    loadRatingData()
  }, [articleId])

  const handleVote = async (voteType: "up" | "down") => {
    if (isLoading) return

    setIsLoading(true)

    try {
      // If user is changing their vote or voting for the first time
      const previousVote = rating.userVote
      let newUpvotes = rating.upvotes
      let newDownvotes = rating.downvotes

      // Remove previous vote if exists
      if (previousVote === "up") {
        newUpvotes -= 1
      } else if (previousVote === "down") {
        newDownvotes -= 1
      }

      // Add new vote if it's different from previous
      let newUserVote: "up" | "down" | null = null
      if (previousVote !== voteType) {
        if (voteType === "up") {
          newUpvotes += 1
          newUserVote = "up"
        } else {
          newDownvotes += 1
          newUserVote = "down"
        }
      }

      // Update local state immediately for better UX
      setRating({
        upvotes: newUpvotes,
        downvotes: newDownvotes,
        userVote: newUserVote,
      })

      // Save to localStorage
      if (newUserVote) {
        localStorage.setItem(`article-vote-${articleId}`, newUserVote)
      } else {
        localStorage.removeItem(`article-vote-${articleId}`)
      }

      // Send to API (this will fail gracefully in demo)
      try {
        await fetch(`/api/articles/${articleId}/rating`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            vote: newUserVote,
            previousVote: previousVote,
          }),
        })
      } catch (apiError) {
        // API call failed, but we've already updated the UI
        console.log("API call failed, using local storage only")
      }
    } catch (error) {
      console.error("Error voting:", error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className={`flex items-center gap-4 ${className}`}>
      <div>
        <h3 className="font-semibold mb-2">Was this article helpful?</h3>
        <div className="flex gap-2">
          <Button
            variant={rating.userVote === "up" ? "default" : "outline"}
            size="sm"
            onClick={() => handleVote("up")}
            disabled={isLoading}
            className="flex items-center gap-2"
          >
            <ThumbsUp className="h-4 w-4" />
            Yes ({rating.upvotes})
          </Button>
          <Button
            variant={rating.userVote === "down" ? "destructive" : "outline"}
            size="sm"
            onClick={() => handleVote("down")}
            disabled={isLoading}
            className="flex items-center gap-2"
          >
            <ThumbsDown className="h-4 w-4" />
            No ({rating.downvotes})
          </Button>
        </div>
      </div>
    </div>
  )
}
