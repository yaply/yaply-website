import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { MarkdownRenderer } from "./markdown-renderer";
import { RiEyeCloseLine } from "react-icons/ri";

interface CommentType {
    id: string,
    content: string,
    commented_time: string,
    relevance: string | number,
    parent_comment_id: string | number,
    nested_level: string | number,
    replying_to: {
      user_name: string,
      user_display_name: string,
    },
    attachment: string | null,
    attachment_is_spoiler: boolean,
    is_edited: boolean,
    is_deleted: boolean,
    commentSection: {
      id: string,
      title: string,
    },
    timestamp: string | null,
}

interface UserDataType {
    user_bio: string | null;
    user_name: string;
    user_id: string;
    user_pfp?: string | null;
    user_display_name: string;
    registered_at: string;
    frequent_communities?: string[] | null;
}

const CommentCard = ({ comment, userData, openImageModal }: { comment: CommentType, userData: UserDataType, openImageModal: (imageUrl: string) => void; }) => {
    // Required states and handlers here:
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [isSpoilerRevealed, setIsSpoilerRevealed] = useState(false);
    const [isTouchDevice, setIsTouchDevice] = useState(false); // State for touch detection
    const [timestamp, setTimestamp] = useState<string>("Just now");

    useEffect(() => {
        // Basic check, consider more robust methods if needed
        const touch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
        setIsTouchDevice(touch);
      }, []);
  
    useEffect(() => {
        // Helper function to format ISO timestamp based on time difference
        function formatTimestamp(isoTimestamp: string) {
            const now: Date = new Date();
            const commentDate: Date = new Date(isoTimestamp); // Parse ISO timestamp
            const diffInSeconds: number = Math.floor((now.getTime() - commentDate.getTime()) / 1000);

            if (diffInSeconds < 60) {
                return "Just now";
            } else if (diffInSeconds < 3600) {
                const minutes = Math.floor(diffInSeconds / 60);
                return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
            } else if (diffInSeconds < 86400) {
                const hours = Math.floor(diffInSeconds / 3600);
                return `${hours} hour${hours > 1 ? 's' : ''} ago`;
            } else if (diffInSeconds < 604800) {
                const days = Math.floor(diffInSeconds / 86400);
                return `${days} day${days > 1 ? 's' : ''} ago`;
            } else if (diffInSeconds < 2592000) {
                const weeks = Math.floor(diffInSeconds / 604800);
                return `${weeks} week${weeks > 1 ? 's' : ''} ago`;
            } else if (diffInSeconds < 31536000) {
                const months = Math.floor(diffInSeconds / 2592000);
                return `${months} month${months > 1 ? 's' : ''} ago`;
            } else {
                const years = Math.floor(diffInSeconds / 31536000);
                return `${years} year${years > 1 ? 's' : ''} ago`;
            }
        }

        // Update the commented_time with the formatted timestamp
        const formattedTime = formatTimestamp(comment.commented_time);
        console.log("Before format:", comment.commented_time);
        setTimestamp(formattedTime)
        console.log("After format:", formattedTime);
    }, [comment]);

    return (
        <>
        <motion.div
            id={comment.id}
            key="normal-comment"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className={`group border-b border-border pb-4 last:border-0`}
        >
        <div className="flex gap-2 sm:gap-3">
          <div className="flex-1 min-w-0">
            <div className="relative mb-1"> {/* Use relative for positioning the button */}
              <div className="flex items-start gap-2 sm:gap-3"> {/* Flex for Avatar + Text Block */}
                {/* Avatar */}
                <div
                    className="relative flex-shrink-0"
                    // Add cursor pointer for mobile tap indication
                    style={{ cursor: isTouchDevice ? 'pointer' : 'default' }}
                >
                {/* 1. Avatar */}
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-foreground-hover flex items-center justify-center">
                    {userData.user_pfp ? (
                        <img
                            src={userData.user_pfp}
                            alt="User Profile"
                            className="w-full h-full rounded-full object-cover"
                        />
                    ) : (
                        <span className="text-primary/80 font-semibold text-sm sm:text-base">??</span>
                    )}
                </div>
            </div>
                {/* Username and Timestamp/Edited Block */}
                <div className="flex-1 min-w-0">
                  {/* Username */}
                  <span className="font-semibold text-text-primary text-sm sm:text-base flex items-center flex-wrap">
                      <span>{userData.user_display_name || "Anonymous"}</span> {/* Wrapped name in span */}
                    </span>
                  {/* Timestamp & Edited Status Row */}
                  <div className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm text-text-secondary mt-0.5">
                    {/* Timestamp */}
                    <span>
                      {timestamp}
                    </span>
                    {/* Edited Status */}
                    {comment.is_edited ? (
                      <div className="flex items-center">
                        <span className="text-text-secondary/70">•</span>
                        <span className="ml-1">
                          Edited
                        </span>
                      </div>
                    ) : null}
                    {comment.replying_to && (
                        <div className="items-center gap-1 min-[550px]:flex hidden"> {/* Flex on screens >=550px, hidden otherwise */}
                        <span className="text-text-secondary/80 text-xs sm:text-sm">
                            replying to
                        </span>
                        <a href={`/user/${comment.replying_to.user_name}`} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline cursor-pointer text-sm sm:text-base">
                            @{comment.replying_to.user_display_name || 'Anonymous'}
                        </a>
                        </div>
                    )}
                  </div>
                </div>
              </div>
              {/* Collapse Button (Positioned absolutely relative to the outer header block) */}
              <button
                className="absolute top-0 right-0 text-text-secondary/70 hover:text-text-secondary rounded p-0.5 hover:bg-foreground-hover" // Position like in Reply.tsx
                onClick={() => setIsCollapsed(!isCollapsed)}
                title={isCollapsed ? "Expand" : "Collapse"}
              >
                {isCollapsed ? (
                  <svg
                    className="w-4 h-4" // Use same size as Reply.tsx
                    viewBox="0 0 20 20" // Use same viewBox as Reply.tsx
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z"
                      clipRule="evenodd"
                    />
                  </svg>
                ) : (
                  <svg
                    className="w-4 h-4" // Use same size as Reply.tsx
                    viewBox="0 0 20 20" // Use same viewBox as Reply.tsx
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M5 10a1 1 0 011-1h8a1 1 0 110 2H6a1 1 0 01-1-1z"
                      clipRule="evenodd"
                    />
                  </svg>
                )}
              </button>
            </div> {/* End Header Block */}

            <motion.div
              initial={false}
              animate={{
                height: isCollapsed ? 0 : "auto",
                opacity: isCollapsed ? 0 : 1,
              }}
              className="overflow-hidden w-full max-w-full"
            >
                  <div className="pl-10 sm:pl-13"> {/* You can adjust padding here, e.g., pt-1 pb-2 */}
                  {comment.content ? (
                      <MarkdownRenderer content={comment.content} />
                    ) : comment.is_deleted && comment.is_deleted === true ? (
                      <div className="text-red-400 italic pb-2">
                        This comment has been deleted.
                      </div>
                    ) : null}
                  {/* Render the image if it exists */}
                  {comment.attachment && (
                  // Container for image and spoiler overlay
                  <div className="mt-4 pb-2 relative max-w-full max-h-64 inline-block overflow-hidden rounded-lg">
                    {/* Spoiler Overlay */}
                    {comment.attachment_is_spoiler && !isSpoilerRevealed && (
                      <motion.div
                        initial={{ opacity: 1 }}
                        animate={{ opacity: isSpoilerRevealed ? 0 : 1 }}
                        transition={{ duration: 0.3 }}
                        className="absolute inset-0 rounded-lg shadow-md bg-black/70 backdrop-blur-md flex items-center justify-center cursor-pointer z-10"
                        onClick={(e) => {
                          e.stopPropagation(); // Prevent image modal click
                          setIsSpoilerRevealed(true);
                        }}
                        style={{ pointerEvents: isSpoilerRevealed ? 'none' : 'auto' }} // Disable pointer events when revealed
                      >
                        <div className="text-center p-4 flex flex-col items-center">
                          <RiEyeCloseLine className="text-white w-8 h-8 mb-2" /> {/* Icon */}
                          <span className="text-white font-semibold text-lg sm:text-xl block">
                            Spoiler
                          </span>
                          <span className="text-gray-300 text-sm sm:text-base mt-1 block">
                            Click to reveal
                          </span>
                        </div>
                      </motion.div>
                    )}
                    {/* Image */}
                    <img
                      src={comment.attachment}
                      alt="Attachment"
                      className={`block max-w-full max-h-64 rounded-lg shadow-md transition-filter duration-300 ${
                        comment.attachment_is_spoiler && !isSpoilerRevealed ? 'blur-sm scale-105' : 'blur-0 scale-100'
                      } ${
                        // Add cursor pointer if not spoiler OR if spoiler is revealed
                        !comment.attachment_is_spoiler || isSpoilerRevealed ? 'cursor-pointer' : ''
                      }`}
                      style={{
                        objectFit: "contain",
                      }}
                      // Allow opening if not spoiler OR if spoiler is revealed
                      onClick={() => {
                        if (comment.attachment && (!comment.attachment_is_spoiler || isSpoilerRevealed)) {
                          openImageModal(comment.attachment);
                        }
                      }}
                    />
                  </div>
                  )}
                  </div>
              <div className="pl-10">
              <div className="flex items-center gap-4 sm:gap-6 text-xs sm:text-sm">
              <div className="flex items-center gap-0"> {/* Use gap-0 */}
                  <button
                    className={`p-1r rounded`}
                    aria-label="Upvote"
                  >
                    <svg
                      className="w-5 h-5"
                      viewBox="0 0 24 24"
                      fill="currentColor" // <<< Use fill="currentColor"
                    >
                      {/* Use the filled arrow path from Reply.tsx */}
                      <path d="M12 4l8 8h-6v8h-4v-8H4l8-8z" />
                    </svg>
                  </button>
                  <span
                    // Use the exact classes from Reply.tsx for the score
                    className={`font-medium text-sm w-5 text-center`}
                  >
                    {comment.relevance} {/* Still use comment.relevance */}
                  </span>
                  <button
                    className={`p-1 rounded`}
                    aria-label="Downvote"
                  >
                    <svg
                      className="w-5 h-5"
                      viewBox="0 0 24 24"
                      fill="currentColor" // <<< Use fill="currentColor"
                    >
                       {/* Use the filled arrow path from Reply.tsx */}
                      <path d="M12 20l-8-8h6V4h4v8h6l-8 8z" />
                    </svg>
                  </button>
                </div>
                </div>
              </div>
            </motion.div>
          </div>
          
        </div>
      </motion.div>
      </>
    );
  };


export default CommentCard;